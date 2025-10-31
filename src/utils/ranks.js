export const ranks = [
  { name: "Herald", mmr: [0, 154, 308, 462, 616] },
  { name: "Guardian", mmr: [770, 924, 1078, 1232, 1386] },
  { name: "Crusader", mmr: [1540, 1694, 1848, 2002, 2156] },
  { name: "Archon", mmr: [2310, 2464, 2618, 2772, 2926] },
  { name: "Legend", mmr: [3080, 3234, 3388, 3542, 3696] },
  { name: "Ancient", mmr: [3850, 4004, 4158, 4312, 4466] },
  { name: "Divine", mmr: [4620, 4820, 5020, 5220, 5420] },
  { name: "Immortal", mmr: [5620] }
];

export const MMR_PER_WIN = 25;

export const romanize = (num) => {
  if (num === null || num === undefined || num < 1 || num > 5) return '';
  const roman = ["I", "II", "III", "IV", "V"];
  return roman[num - 1];
};

export const getRankInfo = (mmr) => {
  let currentRank = null;
  let nextRank = null;
  let nextMedal = null;
  let previousRank = null;

  for (let i = 0; i < ranks.length; i++) {
    const rankData = ranks[i];
    
    if (rankData.name === "Immortal") {
      if (mmr >= rankData.mmr[0]) {
        currentRank = { name: "Immortal", level: null, mmr: rankData.mmr[0] };
        nextRank = null;
        nextMedal = null;
        
        const divineRankData = ranks[ranks.length - 2];
        previousRank = {
          name: divineRankData.name,
          level: divineRankData.mmr.length,
          mmr: divineRankData.mmr[divineRankData.mmr.length - 1]
        };
        break;
      }
    } else {
      for (let j = 0; j < rankData.mmr.length; j++) {
        const currentLevelMMR = rankData.mmr[j];
        const nextLevelMMR = rankData.mmr[j + 1];
        const nextMedalRankData = ranks[i + 1];
        const nextMedalStartMMR = nextMedalRankData ? nextMedalRankData.mmr[0] : Infinity;

        if (mmr >= currentLevelMMR && mmr < (nextLevelMMR ?? nextMedalStartMMR)) {
          currentRank = { name: rankData.name, level: j + 1, mmr: currentLevelMMR };

          if (nextLevelMMR !== undefined) {
            nextRank = { name: rankData.name, level: j + 2, mmr: nextLevelMMR };
          } else if (nextMedalRankData) {
            nextRank = {
              name: nextMedalRankData.name,
              level: nextMedalRankData.name === "Immortal" ? null : 1,
              mmr: nextMedalStartMMR
            };
          } else {
            nextRank = null;
          }
          break;
        }
      }
    }
    if (currentRank) break;
  }

  if (currentRank && currentRank.name !== "Immortal") {
    const currentMedalIndex = ranks.findIndex(rank => rank.name === currentRank.name);
    const nextMedalRankData = ranks[currentMedalIndex + 1];
    
    if (nextMedalRankData) {
      nextMedal = {
        name: nextMedalRankData.name,
        level: nextMedalRankData.name === "Immortal" ? null : 1,
        mmr: nextMedalRankData.mmr[0]
      };
    } else {
      nextMedal = null;
    }

    if (currentRank.level > 1) {
      previousRank = {
        name: currentRank.name,
        level: currentRank.level - 1,
        mmr: ranks[currentMedalIndex].mmr[currentRank.level - 2]
      };
    } else if (currentMedalIndex > 0) {
      const previousMedalRankData = ranks[currentMedalIndex - 1];
      previousRank = {
        name: previousMedalRankData.name,
        level: previousMedalRankData.mmr.length,
        mmr: previousMedalRankData.mmr[previousMedalRankData.mmr.length - 1]
      };
    } else {
      previousRank = null;
    }
  }

  if (!currentRank) {
    if (mmr >= 0) {
      currentRank = { name: ranks[0].name, level: 1, mmr: ranks[0].mmr[0] };
      nextRank = { name: ranks[0].name, level: 2, mmr: ranks[0].mmr[1] };
      nextMedal = { name: ranks[1].name, level: 1, mmr: ranks[1].mmr[0] };
    }
  }

  return { currentRank, nextRank, nextMedal, previousRank };
};

export const getRankImagePath = (rank) => {
  if (!rank) return '';
  const level = rank.level;
  const name = rank.name.toLowerCase();
  return `./${name}${rank.name === 'Immortal' ? '' : '-' + level}.webp`;
};

export const getRankDisplayName = (rank) => {
  if (!rank) return '';
  return `${rank.name} ${rank.name !== 'Immortal' ? romanize(rank.level) : ''}`.trim();
};
