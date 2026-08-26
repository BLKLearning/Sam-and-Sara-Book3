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
    $(".imagealt").each(function () {
      $(this).attr("alt", arrLang[_currLanguage][$(this).attr("data-localize")]);
    });
    $(".titlelang").each(function () {
      $(this).attr(
        "title",
        arrLang[_currLanguage][$(this).attr("data-localize")]
      );
    });
    //update the lang attribute of the html element - fr2 is still French
    _parentHTML.setAttribute(
      "lang",
      (_currLanguage === "en" ? "en" : "fr") + "-CA"
    );
    //set the title of the parent iframe
    if (_parentiFrame != null) {
      _parentiFrame.setAttribute("aria-label", arrLang[_currLanguage]["title"]);
    }
    //translate the parent window title
    if (_parentDocument != null) {
      generateParentWindowTitle();
    }
    //answers already given belong to the previous language
    resetActivities();
    wrapStoryWords();
    if (typeof resizeFont === "function") {
      resizeFont();
    }
  }
}

// puts the open spread in the browser tab so a screen reader announces where you are.
function generateParentWindowTitle() {
  if (_parentDocument == null || arrLang == null) {
    return;
  }
  var titletext = arrLang[_currLanguage]["title"];
  var firstvisiblepage = document.querySelector(".page-wrapper:not([inert])");
  if (firstvisiblepage) {
    var pageelem = firstvisiblepage.querySelector("[data-localize-title]");
    if (pageelem) {
      titletext =
        arrLang[_currLanguage][pageelem.getAttribute("data-localize-title")] +
        " - " +
        titletext;
    }
  }
  _parentDocument.querySelector("title").innerText = titletext;
}

window.addEventListener("load", function () {
  _parentHTML = this.document.querySelector("html");
  $.getJSON("assets/audio/timings.json", function (timings) {
    //when each word is spoken, for the read-aloud highlight
    _timings = timings;
  });
  $.getJSON("content.json", function (arrlang) {
    //save this so we don't have to read it again
    arrLang = arrlang;

    translatePage();

    $(function () {
      $(".translate").click(function () {
        //a language change means a different recording, so stop this one
        stopStory();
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

// read aloud: the speaker button plays the page's recording and lights each word.
// word times are precomputed in assets/audio/timings.json, so the highlight does not
// depend on the browser having a speech engine. that file is now maintained by hand.
var _timings = null;
var _player = null;

// wraps each word in its own span so highlighting is a class toggle, not a rewrite.
// runs after translatePage() swaps the text, and before adjustFontSize() measures it.
function wrapStoryWords() {
  document.querySelectorAll(".story-text").forEach(function (page) {
    var index = 0;
    page.querySelectorAll("span.lang").forEach(function (line) {
      var parts = splitStoryWords(line.textContent);
      if (!parts.length) {
        return;
      }
      line.textContent = "";
      parts.forEach(function (part) {
        // quote marks go outside the span, so a lone guillemet never lights up.
        if (part.prefix) {
          line.appendChild(document.createTextNode(part.prefix));
        }
        var word = document.createElement("span");
        word.className = "story-word";
        word.setAttribute("data-w", index++);
        word.textContent = part.word;
        line.appendChild(word);
        if (part.suffix) {
          line.appendChild(document.createTextNode(part.suffix));
        }
        // the separator goes back as it came, so a &nbsp; holding two words still holds.
        if (part.sep) {
          line.appendChild(document.createTextNode(part.sep));
        }
      });
    });
  });
}

function stopStory() {
  if (!_player) {
    return;
  }
  // let go of the player first. pausing fires events that must not stop the next one.
  var player = _player;
  _player = null;

  cancelAnimationFrame(player.raf);
  player.audio.removeEventListener("ended", stopStory);
  player.audio.removeEventListener("error", stopStory);
  player.audio.pause();
  player.words.forEach(function (word) {
    word.classList.remove("is-speaking");
  });
  player.button.classList.remove("is-playing");
  player.button.setAttribute("aria-pressed", "false");
}

function playStory(button) {
  var wasPlaying = _player && _player.button === button;
  stopStory();
  if (wasPlaying) {
    return; /* a second click on the button that is playing stops it */
  }

  var page = button.getAttribute("data-page");
  var source = arrLang && arrLang[_currLanguage]["audio-" + page];
  if (!source) {
    return;
  }
  var timing = _timings && _timings[_currLanguage + "/" + page];
  var audio = new Audio(source);

  _player = {
    audio: audio,
    button: button,
    words: Array.prototype.slice.call(
      button.closest(".inner").querySelectorAll(".story-text .story-word")
    ),
    starts: timing ? timing.w : [],
    spoken: -1,
    raf: 0
  };

  button.classList.add("is-playing");
  button.setAttribute("aria-pressed", "true");
  audio.addEventListener("ended", stopStory);
  audio.addEventListener("error", stopStory);
  audio.play();
  followAudio();
}

// binary searches the start times for the word being spoken right now.
// only touches the class when the answer changes, not every frame.
function followAudio() {
  if (!_player) {
    return;
  }
  var starts = _player.starts;
  var now = _player.audio.currentTime;
  var lo = 0;
  var hi = starts.length - 1;
  var speaking = -1;
  while (lo <= hi) {
    var mid = (lo + hi) >> 1;
    if (starts[mid] <= now) {
      speaking = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  if (speaking !== _player.spoken) {
    if (_player.words[_player.spoken]) {
      _player.words[_player.spoken].classList.remove("is-speaking");
    }
    if (_player.words[speaking]) {
      _player.words[speaking].classList.add("is-speaking");
    }
    _player.spoken = speaking;
  }

  _player.raf = requestAnimationFrame(followAudio);
}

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

// activity feedback comes from content.json too, so all three languages read naturally.
function activityFeedback(key) {
  if (arrLang == null || arrLang[_currLanguage] == null) {
    return "";
  }
  return arrLang[_currLanguage][key] || "";
}

function announce(region, wasCorrect) {
  if (region) {
    region.textContent = activityFeedback(
      wasCorrect ? "feedback-correct" : "feedback-incorrect"
    );
  }
}

// activity 2: pick the definition that fits the sentence.
document.querySelectorAll(".multi_img_question").forEach(function (question) {
  var correct = question.getAttribute("data-correct");
  var labels = question.querySelectorAll(".image-choice");
  var radios = question.querySelectorAll('input[type="radio"]');
  var liveRegion = question.querySelector(".multi-img-live-feedback");

  labels.forEach(function (label, index) {
    var input = label.querySelector("input");

    function select() {
      radios.forEach(function (radio) {
        radio.checked = false;
      });
      labels.forEach(function (other) {
        other.classList.remove("correct", "incorrect");
        other.setAttribute("aria-checked", "false");
      });

      input.checked = true;
      label.setAttribute("aria-checked", "true");

      var wasCorrect = input.value === correct;
      label.classList.add(wasCorrect ? "correct" : "incorrect");
      announce(liveRegion, wasCorrect);
    }

    label.addEventListener("click", select);

    label.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        select();
      } else if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        labels[(index + 1) % labels.length].focus();
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        labels[(index - 1 + labels.length) % labels.length].focus();
      }
    });
  });
});

// activities 3-6: circle every copy of the high frequency word.
// translatePage() writes the passages in later, so the listener goes on the document.
function toggleCircledWord(word) {
  var circled = word.classList.toggle("circled");
  word.setAttribute("aria-pressed", circled ? "true" : "false");
}

document.addEventListener("click", function (event) {
  var word = event.target.closest && event.target.closest(".circle-word");
  if (word) {
    toggleCircledWord(word);
  }
});

document.addEventListener("keydown", function (event) {
  if (event.key !== "Enter" && event.key !== " ") {
    return;
  }
  var word = event.target.closest && event.target.closest(".circle-word");
  if (word) {
    event.preventDefault();
    toggleCircledWord(word);
  }
});

// the right answer is however many target words the passage holds, which differs per language.
document.querySelectorAll(".hfw-count").forEach(function (box) {
  box.addEventListener("input", function () {
    var page = box.closest(".page");
    var expected = page.querySelectorAll(".circle-word").length;
    var region = page.querySelector(".hfw-count-feedback");
    var typed = box.value.trim();

    box.classList.remove("correct", "incorrect");
    if (typed === "") {
      region.textContent = "";
      return;
    }

    var wasCorrect = Number(typed) === expected;
    box.classList.add(wasCorrect ? "correct" : "incorrect");
    announce(region, wasCorrect);
  });
});

// activity 7: true or false.
document.querySelectorAll(".tf-row").forEach(function (row) {
  var correct = row.getAttribute("data-correct");
  var faces = row.querySelectorAll(".tf-face");
  var liveRegion = row.querySelector(".tf-feedback");

  faces.forEach(function (face) {
    face.addEventListener("click", function () {
      faces.forEach(function (other) {
        other.classList.remove("chosen", "correct", "incorrect");
        other.setAttribute("aria-checked", "false");
      });

      face.classList.add("chosen");
      face.setAttribute("aria-checked", "true");

      var wasCorrect = face.getAttribute("data-value") === correct;
      face.classList.add(wasCorrect ? "correct" : "incorrect");
      announce(liveRegion, wasCorrect);
    });
  });
});

// circled words and their counts belong to the language that was on screen, so they reset.
// anything typed is the learner's and is left alone.
function resetActivities() {
  document.querySelectorAll(".circle-word").forEach(function (word) {
    word.classList.remove("circled");
    word.setAttribute("aria-pressed", "false");
  });
  document.querySelectorAll(".hfw-count").forEach(function (box) {
    box.value = "";
    box.classList.remove("correct", "incorrect");
  });
  document
    .querySelectorAll(
      ".multi-img-live-feedback, .tf-feedback, .hfw-count-feedback"
    )
    .forEach(function (region) {
      region.textContent = "";
    });
}
