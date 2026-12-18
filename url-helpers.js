/*
 * URL helpers for Google review links.
 * These functions are standalone utilities and are not loaded by index.html.
 */

(function (root) {
  "use strict";

  function normalizeGoogleReviewUrl(value) {
    var input = String(value || "").trim();
    if (!input) return null;

    var match = input.match(
      /(?:https?:\/\/)?g\.page\/r\/[A-Za-z0-9_-]+(?:\/review)?/
    );

    if (!match) return null;

    var url = match[0].replace(/^(?!https?:)/, "https://");
    return /\/review$/.test(url) ? url : url + "/review";
  }

  function reviewUrlFromPlaceId(value) {
    var placeId = String(value || "").trim();

    if (!/^(?:ChIJ|GhIJ)[A-Za-z0-9_-]{15,}$/.test(placeId)) {
      return null;
    }

    return "https://search.google.com/local/writereview?placeid=" +
      encodeURIComponent(placeId);
  }

  var helpers = {
    normalizeGoogleReviewUrl: normalizeGoogleReviewUrl,
    reviewUrlFromPlaceId: reviewUrlFromPlaceId
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = helpers;
  } else {
    root.GoogleReviewUrlHelpers = helpers;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
