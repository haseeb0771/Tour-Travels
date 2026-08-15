const cache = new Map();
const TTL = 300;

const defaults = { max: 100 };

function set(key, value, ttl = TTL) {
  if (cache.size >= defaults.max) {
    const oldest = cache.keys().next().value;
    cache.delete(oldest);
  }
  cache.set(key, { value, expiry: Date.now() + ttl * 1000 });
}

function get(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiry) {
    cache.delete(key);
    return null;
  }
  return entry.value;
}

function del(key) {
  cache.delete(key);
}

function flush() {
  cache.clear();
}

module.exports = { set, get, del, flush };
