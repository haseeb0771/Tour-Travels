const filterObj = (obj, ...allowed) => {
  const filtered = {};
  for (const key of Object.keys(obj)) {
    if (allowed.includes(key)) {
      filtered[key] = obj[key];
    }
  }
  return filtered;
};

module.exports = filterObj;
