window.HELP_IMPROVE_VIDEOJS = false;

$(document).ready(function () {
  // Video switcher
  var currentVideoIndex = 0;
  var $videoTrack = $(".video-switcher-track");
  var $videoSlides = $(".video-switcher-slide");
  var $videoDots = $(".video-dot");
  var $videoViewport = $(".video-switcher-viewport");

  function syncVideoSwitcherHeight() {
    if (!$videoSlides.length || !$videoViewport.length) return;
  
    var $activeCard = $videoSlides
      .eq(currentVideoIndex)
      .find(".result-video-card");
  
    if (!$activeCard.length) return;
  
    window.requestAnimationFrame(function () {
      $videoViewport.css("height", $activeCard.outerHeight(true) + "px");
    });
  }

  function classifyDemoVideo(video) {
    if (!video.videoWidth || !video.videoHeight) return;
  
    var ratio = video.videoWidth / video.videoHeight;
    var $card = $(video).closest(".result-video-card");
  
    $card.removeClass("video-card-portrait video-card-wide video-card-ultrawide");
  
    if (ratio < 0.85) {
      $card.addClass("video-card-portrait");
    } else if (ratio > 2.2) {
      $card.addClass("video-card-ultrawide");
    } else {
      $card.addClass("video-card-wide");
    }
  
    syncVideoSwitcherHeight();
  }
  
  $(".video-switcher .demo-video").each(function () {
    var video = this;
  
    if (video.readyState >= 1) {
      classifyDemoVideo(video);
    } else {
      video.addEventListener("loadedmetadata", function () {
        classifyDemoVideo(video);
      });
    }
  
    video.addEventListener("loadeddata", syncVideoSwitcherHeight);
  });

  function updateVideoSwitcher(index) {
    if (!$videoSlides.length) return;

    if (index < 0) index = $videoSlides.length - 1;
    if (index >= $videoSlides.length) index = 0;

    currentVideoIndex = index;

    $videoTrack.css("transform", "translateX(-" + (index * 100) + "%)");

    $videoDots.removeClass("is-active");
    $('.video-dot[data-index="' + index + '"]').addClass("is-active");

    syncVideoSwitcherHeight();
  }

  // Display-only videos: no native controls, no click interaction.
  $(".display-only-video").each(function () {
    var video = this;

    video.controls = false;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.disablePictureInPicture = true;
    video.disableRemotePlayback = true;

    video.addEventListener("pause", function () {
      if (document.visibilityState === "visible") {
        video.play().catch(function () {});
      }
    });

    video.addEventListener("contextmenu", function (event) {
      event.preventDefault();
    });

    video.play().catch(function () {});
  });

  function classifyDemoVideo(video) {
    if (!video.videoWidth || !video.videoHeight) return;

    var ratio = video.videoWidth / video.videoHeight;
    var $card = $(video).closest(".result-video-card");

    $card.removeClass("video-card-portrait video-card-wide video-card-ultrawide");

    if (ratio < 0.85) {
      $card.addClass("video-card-portrait");
    } else if (ratio > 2.2) {
      $card.addClass("video-card-ultrawide");
    } else {
      $card.addClass("video-card-wide");
    }

    syncVideoSwitcherHeight();
  }

  $(".video-switcher .demo-video").each(function () {
    var video = this;

    if (video.readyState >= 1) {
      classifyDemoVideo(video);
    } else {
      video.addEventListener("loadedmetadata", function () {
        classifyDemoVideo(video);
      });
    }
  });

  $(".video-switcher-arrow.prev").click(function () {
    updateVideoSwitcher(currentVideoIndex - 1);
  });

  $(".video-switcher-arrow.next").click(function () {
    updateVideoSwitcher(currentVideoIndex + 1);
  });

  $videoDots.click(function () {
    var index = parseInt($(this).attr("data-index"), 10);
    updateVideoSwitcher(index);
  });

  $(window).on("resize", syncVideoSwitcherHeight);

  updateVideoSwitcher(0);

  // Mobile navbar toggle.
  $(".navbar-burger").click(function () {
    $(".navbar-burger").toggleClass("is-active");
    $(".navbar-menu").toggleClass("is-active");
  });

  // Close mobile navbar after clicking an internal navigation item.
  $(".navbar-menu .navbar-item").click(function () {
    $(".navbar-burger").removeClass("is-active");
    $(".navbar-menu").removeClass("is-active");
  });

  // Initialize Bulma carousel only when carousel elements exist.
  if (typeof bulmaCarousel !== "undefined" && document.querySelector(".carousel")) {
    bulmaCarousel.attach(".carousel", {
      slidesToScroll: 1,
      slidesToShow: 3,
      loop: true,
      infinite: true,
      autoplay: false,
      autoplaySpeed: 3000
    });
  }

  // Initialize Bulma slider only when slider elements exist.
  if (typeof bulmaSlider !== "undefined" && document.querySelector(".slider")) {
    bulmaSlider.attach();
  }

  $("video").each(function () {
    this.muted = true;
    this.playsInline = true;
  
    if (this.classList.contains("display-only-video")) {
      this.controls = false;
      this.disablePictureInPicture = true;
      this.disableRemotePlayback = true;
    }
  
    var playPromise = this.play();
    if (playPromise !== undefined) {
      playPromise.catch(function () {});
    }
  });

  // Right-side dot navigation active state.
  var sectionIds = ["abstract", "overview", "method", "results", "resources", "bibtex"];

  var sections = sectionIds
    .map(function (id) {
      return document.getElementById(id);
    })
    .filter(function (el) {
      return el !== null;
    });

  var $sideNav = $(".side-dot-nav");
  var $dotLinks = $(".dot-link");

  function setActiveSection(activeId) {
    $dotLinks.removeClass("active");
    $(".project-navbar .navbar-item").removeClass("is-current-section");
  
    if (!activeId) {
      $sideNav.removeClass("is-visible");
      return;
    }
  
    $sideNav.addClass("is-visible");
    $('.dot-link[data-section="' + activeId + '"]').addClass("active");
    $('.project-navbar .navbar-item[href="#' + activeId + '"]').addClass("is-current-section");
  }

  function updateSideDotNav() {
    if (!sections.length) {
      setActiveSection(null);
      return;
    }

    // 用视口中线偏上一点的位置判断当前 section。
    // 在 head 和 teaser 区域时，这条线还没有进入 abstract，所以导航不会显示。
    var markerY = window.innerHeight * 0.45;
    var activeId = null;

    sections.forEach(function (section) {
      var rect = section.getBoundingClientRect();

      if (rect.top <= markerY && rect.bottom >= markerY) {
        activeId = section.id;
      }
    });

    setActiveSection(activeId);
  }

  var ticking = false;

  function requestNavUpdate() {
    if (!ticking) {
      window.requestAnimationFrame(function () {
        updateSideDotNav();
        ticking = false;
      });

      ticking = true;
    }
  }

  updateSideDotNav();

  $(window).on("scroll resize", requestNavUpdate);
});