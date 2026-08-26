// assets/audio/timings.json is indexed by the units splitStoryWords() returns, one
// time per unit in reading order. change how text splits here and every word time in
// that file silently points at the wrong word.

// story pages are the even ones, 2-32. their text keys run two ahead: M04 is page 2.
var STORY_PAGES = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32];

function storyLineKeys(page) {
  var key = page + 2;
  var prefix = "M" + (key < 10 ? "0" : "") + key + "-";
  return [prefix + "1", prefix + "2", prefix + "3"];
}

// content.json writes non-breaking spaces as &nbsp;. the dom hands us U+00A0.
function decodeStoryText(raw) {
  return String(raw == null ? "" : raw).replace(/&nbsp;/g, "\u00a0");
}

var STORY_SPOKEN = /[0-9A-Za-z\u00c0-\u024f]/;
// U+2019 is in neither set. here it is the apostrophe in Sara's, C'est, d'explorer.
var STORY_OPENERS = /^[\u00ab\u201c\u2018"]+/;
var STORY_CLOSERS = /[\u00bb\u201d"]+$/;

// splits a line into { prefix, word, suffix, sep }. only word gets highlighted,
// and all four concatenated rebuild the line character for character.
//
// french spaces its punctuation, so a lone « or » would otherwise be a word of its
// own and light up as though it had been spoken. openers fold onto the word after
// them, everything else onto the word before.
function splitStoryWords(text) {
  var parts = [];
  var pattern = /([^\s\u00a0]+)([\s\u00a0]*)/g;
  var pending = "";
  var match;

  while ((match = pattern.exec(text)) !== null) {
    var token = match[1];
    var sep = match[2];

    if (!STORY_SPOKEN.test(token)) {
      if (STORY_OPENERS.test(token) || !parts.length) {
        pending += token + sep;
      } else {
        var previous = parts[parts.length - 1];
        previous.suffix += previous.sep + token;
        previous.sep = sep;
      }
      continue;
    }

    var opener = token.match(STORY_OPENERS);
    var prefix = pending + (opener ? opener[0] : "");
    if (opener) {
      token = token.slice(opener[0].length);
    }
    var closer = token.match(STORY_CLOSERS);
    if (closer) {
      token = token.slice(0, token.length - closer[0].length);
    }

    parts.push({ prefix: prefix, word: token, suffix: closer ? closer[0] : "", sep: sep });
    pending = "";
  }

  // an opener with nothing after it. does not happen in this book, but the line
  // still has to come back whole.
  if (pending) {
    if (parts.length) {
      parts[parts.length - 1].suffix += parts[parts.length - 1].sep + pending;
      parts[parts.length - 1].sep = "";
    } else {
      parts.push({ prefix: "", word: pending, suffix: "", sep: "" });
    }
  }
  return parts;
}

// the spoken words of a page in reading order. this is what the timings file is indexed by.
function storyPageWords(strings, page) {
  var words = [];
  storyLineKeys(page).forEach(function (key) {
    splitStoryWords(decodeStoryText(strings[key])).forEach(function (part) {
      words.push(part.word);
    });
  });
  return words;
}
