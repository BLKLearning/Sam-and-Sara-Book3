var _parentHTML;
var _parentiFrame = parent.document.getElementById("scorm_object");
var _parentDocument = parent.document.querySelector("html");

/* ========================================================================
 * Language Selector
 * ======================================================================== */

/* When the user clicks on the button,
toggle between hiding and showing the dropdown content */
function myFunction() {
  var openDropdown = document.getElementById("myDropdown");
  var dropDownBtn = document.getElementById("myDropdownBtn");
  dropDownBtn.setAttribute(
    "aria-expanded",
    openDropdown.classList.contains("show") ? "false" : "true"
  );

  openDropdown.classList.toggle("show");
}

// Close the dropdown menu if the user clicks outside of it
window.onclick = function (event) {
  if (!event.target.matches(".dropbtn")) {
    var dropdowns = document.getElementsByClassName("dropdown-content");
    var i;
    for (i = 0; i < dropdowns.length; i++) {
      var openDropdown = dropdowns[i];
      if (openDropdown.classList.contains("show")) {
        openDropdown.classList.remove("show");
      }
    }
  }
};

function myFunctionReveal() {
  var x = document.getElementById("myDIV");
  if (x.style.display === "none") {
    x.style.display = "block";
  } else {
    x.style.display = "none";
  }
}

/* ==============================================
      Translation
   ============================================== */

var _currLanguage = "en";
var arrLang;

function translatePage() {
  if (arrLang == null) {
    $.getJSON("content.json", function (arrlang) {
      //save this so we don't have to read it again
      arrLang = arrlang;
      translatePage();
    });
  } else {
    $(".lang").each(function () {
      $(this).html(arrLang[_currLanguage][$(this).attr("data-localize")]);
    });
    var image = $(this).attr("id");
    $(".image").each(function () {
      $(this).html(arrLang[_currLanguage][$(this).attr("data-localize")]);
    });
    var video = $(this).attr("id");
    $(".video").each(function () {
      $(this).html(arrLang[_currLanguage][$(this).attr("data-localize")]);
    });
    $(".aria").each(function () {
      $(this).attr(
        "aria-label",
        arrLang[_currLanguage][$(this).attr("data-localize")]
      );
    });
    //update the lang attribute of the html element
    _parentHTML.setAttribute("lang", _currLanguage + "-CA");
    //set the title of the parent iframe
    if (_parentiFrame != null) {
      _parentiFrame.setAttribute("aria-label", arrLang[_currLanguage]["title"]);
    }
    //translate the parent window title
    if (_parentDocument != null) {
      _parentDocument.querySelector("title").innerText =
        arrLang[_currLanguage]["title"];
    }
  }
}

window.addEventListener("load", function () {
  _parentHTML = this.document.querySelector("html");
  $.getJSON("content.json", function (arrlang) {
    //save this so we don't have to read it again
    arrLang = arrlang;

    translatePage();

    $(function () {
      $(".translate").click(function () {
        _currLanguage = $(this).attr("id");

        translatePage();
        //if language changes then store this in SCORM bookmarking
      });
    });

    //set the title of the parent iframe
    if (_parentiFrame != null && arrLang != null) {
      _parentiFrame.setAttribute("aria-label", arrLang[_currLanguage]["title"]);
    }

    //skip to main content - only if we're in a SCORM window
    if (_parentiFrame != null) {
      var skipanchor = parent.document.querySelector("a");
      skipanchor.setAttribute(
        "href",
        "javascript:document.getElementById('scorm_object').contentWindow.dealWithSkip();"
      );
    }
  });
});

// /* ==============================================
//       Text - Audio Highlight
//    ============================================== */

// function playText(text, recording = "", speed = 1) {
//   const speakButtons = document.getElementsByClassName("speak");
//   // const pageText = document.getElementById(text);
//   // const words = pageText.innerText.trim();
//   // const wordList = words.trim().split(" ");

//   // console.log(words);
//   // console.log(wordList);

//   const displayList = document.getElementById(text);
//   const words = displayList.innerText.trim();
//   const highlightedSpan = displayList.getElementsByTagName("span");
//   console.log(words);

//   var num = 0;
//   /* Disable all buttons so speech does not repeat or allow another instance to run */

//   for (var i = 0; i < speakButtons.length; i++) {
//     speakButtons[i].disabled = true;
//   }

//   /* New object for utterance instance */

//   const utterance = new SpeechSynthesisUtterance(words);

//   /* After completing a spoken line, re-enable all buttons */

//   utterance.lang = "en-CA";

//   if (_currLanguage === "fr") {
//     utterance.lang = "fr-CA";
//   }

//   utterance.rate = speed;
//   utterance.volume = 0;

//   if (recording === "") {
//     utterance.volume = 1;
//   }

//   /* Play recording of mp3 audio */
//   const audio = new Audio(recording);
//   audio.play();

//   /* Boundary of each word read, highlight a word */

//   var textColor;

//   utterance.addEventListener("boundary", (event) => {
//     /* Only want word elements be read */
//     /* Counting sentence elements will cause the num variable to race ahead */

//     if (event.name === "sentence") {
//       return;
//     }

//     // const wordStart = event.charIndex;

//     // let wordLength = event.charLength;
//     // if (wordLength === undefined) {
//     //   // Safari doesn't provide charLength, so fall back to a regex to find the current word and its length (probably misses some edge cases, but good enough for this demo)
//     //   const match = words.substring(wordStart).match(/^[a-z\d']*/i);
//     //   wordLength = match[0].length;
//     // }

//     // // wrap word in <mark> tag
//     // const wordEnd = wordStart + wordLength;
//     // const word = words.substring(wordStart, wordEnd);
//     // const markedText = words.substring(0, wordStart) + '<span style="background-color: yellow;">' + word + '</span>' + words.substring(wordEnd);
//     // pageText.innerHTML = markedText;
//     // });
//     originalTextColor = textColor;

//     textColor = highlightedSpan[num].style.color;

//     changeBackgroundColor(highlightedSpan[num], "yellow");

//     if (num > 0) {
//       revertBackgroundColor(highlightedSpan[num - 1], originalTextColor);
//     }

//     num += 1;
//   });

//   /* Voice out the utterance taken from the page's text content */
//   utterance.addEventListener("end", () => {
//     for (var i = 0; i < speakButtons.length; i++) {
//       speakButtons[i].disabled = false;
//     }

//     for (var i = 0; i < highlightedSpan.length; i++) {
//       highlightedSpan[i].style.backgroundColor = null;

//       if (i === highlightedSpan.length - 1) {
//         revertBackgroundColor(highlightedSpan[i], textColor);
//       }
//     }
//   });

//   speechSynthesis.speak(utterance);
// }

//   if (originalText.length > 1) {
//     originalText.forEach((element) => pageText.innerHTML += element);

// }

//     else {
//   pageText.innerHTML = words;
//     }
// });

function playText(text, recording = "") {
  const speakButtons = document.getElementsByClassName("speak");
  const translateButtons = document.getElementsByClassName("translate");
  let speed = 1;
  const audioFile = document.getElementById(recording).innerText;
  const recordingContents = audioFile.split("|");
  //console.log(recordingContents);
  if (recordingContents.length > 1) {
    //console.log(recordingContents[1]);
    speed = +recordingContents[1];
    //console.log(speed);
  } // const audioLink = audioFile.innerText.trim();

  // if (audioLink == null) {
  //   const audio = new Audio("");
  // } else {
  //   const audio = new Audio(audioLink);
  // }

  const audio = new Audio(recordingContents[0]);
  const displayList = document.getElementById(text);
  const words = displayList.innerText.trim();

  // console.log(audioLink);

  //build array representing words with <span> </span>
  var displayWordArray = new Array();
  var validWordArray = new Array();
  const spiltonSpan = displayList.innerHTML.trim().split("<span");

  spiltonSpan.forEach((spanElem, index) => {
    const splitonEndSpan = spanElem.trim().split("</span>");
    if (splitonEndSpan.length == 1) {
      /* words before span - shouldn't happen */
      if (splitonEndSpan[0] != "") {
        const retVals = doSplit(
          spanElem,
          displayWordArray,
          validWordArray,
          false
        );
        [displayWordArray, validWordArray] = retVals;
      }
    } else if (splitonEndSpan.length >= 2) {
      const splitBetweenSpan = splitonEndSpan[0].trim().split(">");
      displayWordArray.push("<span " + splitBetweenSpan[0] + ">");
      /* words inside span*/
      const retVals = doSplit(
        splitBetweenSpan[1],
        displayWordArray,
        validWordArray,
        true
      );
      [displayWordArray, validWordArray] = retVals;

      /*words after the span - shouldn't happen */
      if (splitonEndSpan[1] != "") {
        const retVals = doSplit(
          splitonEndSpan[1],
          displayWordArray,
          validWordArray,
          false
        );
        [displayWordArray, validWordArray] = retVals;
      }
    }
  });

  var num = 0;
  /* Disable all buttons so speech does not repeat or allow another instance to run */

  for (var i = 0; i < speakButtons.length; i++) {
    speakButtons[i].disabled = true;
  }

  for (var i = 0; i < translateButtons.length; i++) {
    translateButtons[i].disabled = true;
  }

  const utterance = new SpeechSynthesisUtterance(words);

  utterance.volume = 0;
  utterance.rate = speed;
  utterance.lang = "en-CA";

  // if (_currLanguage === "fr") {
  //   utterance.lang = "fr-CA";
  // }

  utterance.addEventListener("boundary", (event) => {
    /* Only want word elements be read */
    /* Counting sentence elements will cause the num variable to race ahead */

    if (event.name === "sentence") {
      return;
    }

    num = highlightWord(displayList, displayWordArray, validWordArray, num);

    num++;
  });

  utterance.addEventListener("end", () => {
    for (var i = 0; i < speakButtons.length; i++) {
      speakButtons[i].disabled = false;
    }
    for (var i = 0; i < translateButtons.length; i++) {
      translateButtons[i].disabled = false;
    }
    highlightWord(displayList, displayWordArray, validWordArray, -1);
  });

  //   /* Play recording of mp3 audio */

  audio.play();
  speechSynthesis.speak(utterance);
}

function highlightWord(wordElem, wordArray, validWordArray, wordNum) {
  var tempWordArray = wordArray.slice();
  var currWord;

  if (wordNum >= 0 && wordNum < validWordArray.length) {
    currWord = tempWordArray[validWordArray[wordNum]];
    //first check for stand alone punctuation that isn't a word
    if (/^((?![a-zA-Z0-9\xE0\xC0]).)*$/.test(currWord)) {
      wordNum++;
      wordNum = highlightWord(wordElem, wordArray, validWordArray, wordNum);
    } else {
      tempWordArray[validWordArray[wordNum]] = "<mark>" + currWord + "</mark>";
      wordElem.innerHTML = tempWordArray.join(" ");
    }
  } else {
    wordElem.innerHTML = tempWordArray.join(" ");
  }

  return wordNum;
}

function doSplit(stringToSplit, displayWordArray, validWordArray, pushEndSpan) {
  const tempSplit = stringToSplit.trim().split(/\s+/);
  const range = [...Array(tempSplit.length).keys()].map(
    (x) => x + displayWordArray.length
  );
  displayWordArray = displayWordArray.concat(tempSplit);
  if (pushEndSpan) {
    displayWordArray.push("</span>");
  }
  validWordArray = validWordArray.concat(range);

  return [displayWordArray, validWordArray];
}

function changeBackgroundColor(element, color) {
  element.style.backgroundColor = color;
  /* Accessible text color for bright highlight */
  element.style.color = "black";
}

function revertBackgroundColor(element, color) {
  element.style.backgroundColor = null;
  element.style.color = color;
  element.style.transition = "all 0.15s";
}

/* How to compensate for non-alphanumeric characters to prevent being read in */

/* ========================================================================
 * button highlight
 * ======================================================================== */
function showHighlight(buttonElement) {
  const blueImage = buttonElement.nextElementSibling;
  blueImage.setAttribute("style", "opacity:1");

  //for testing
  buttonElement.classList.toggle("show-highlightButton");
  buttonElement.classList.toggle("hide-highlightButton");
}
function hideHighlight(buttonElement) {
  const blueImage = buttonElement.nextElementSibling;
  if (!blueImage.hasAttribute("seen")) {
    blueImage.setAttribute("style", "opacity:0");
  }

  //for testing
  buttonElement.classList.toggle("show-highlightButton");
  buttonElement.classList.toggle("hide-highlightButton");
}

function startBook(selectedLanguage) {
  _currLanguage = selectedLanguage;

  translatePage();

  document.querySelector(".ui__splash").style.display = "none";
  document.querySelector(".ui__header").style.display = "flex";
  document.querySelector(".ui__main").style.display = "flex";

  resizeFrame();

  document.querySelector("#maincontent").focus();
}

function dealWithSkip() {
  if (document.querySelector(".ui__splash").style.display == "none") {
    document.querySelector("#maincontent").focus();
  } else {
    document.querySelector(".startBookEnglish").focus();
  }
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}
