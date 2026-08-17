const crypto = require('crypto');

/**
 * Generates Gravatar URL from user email address
 * @param {string} email 
 * @param {number} size 
 * @returns {string} Gravatar URL
 */
const getGravatarUrl = (email, size = 200) => {
  if (!email) {
    return `https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&s=${size}`;
  }
  const cleanEmail = email.trim().toLowerCase();
  const hash = crypto.createHash('md5').update(cleanEmail).digest('hex');
  return `https://www.gravatar.com/avatar/${hash}?d=identicon&s=${size}`;
};

module.exports = { getGravatarUrl };
