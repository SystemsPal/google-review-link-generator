/*
 * URL helpers for Google review links.
 * Standalone browser and CommonJS utilities.
 */
(function (root) {
  "use strict";

  var GOOGLE_REVIEW_HOSTS = ["g.page", "search.google.com", "maps.app.goo.gl"];
  var PLACE_ID_PATTERN = /^(?:ChIJ|GhIJ)[A-Za-z0-9_-]{15,}$/;

  function cleanText(value) {
    return String(value == null ? "" : value).trim();
  }

  function isHttpUrl(value) {
    try {
      var parsed = new URL(cleanText(value));
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch (error) {
      return false;
    }
  }

  function normalizeGoogleReviewUrl(value) {
    var input = cleanText(value);
    if (!input) return null;
    var match = input.match(/(?:https?:\/\/)?g\.page\/r\/[A-Za-z0-9_-]+(?:\/review)?/);
    if (!match) return null;
    var url = match[0].replace(/^(?!https?:)/, "https://");
    return /\/review$/.test(url) ? url : url + "/review";
  }

  function reviewUrlFromPlaceId(value) {
    var placeId = cleanText(value);
    if (!PLACE_ID_PATTERN.test(placeId)) return null;
    return "https://search.google.com/local/writereview?placeid=" +
      encodeURIComponent(placeId);
  }

  function extractPlaceId(value) {
    var input = cleanText(value);
    if (PLACE_ID_PATTERN.test(input)) return input;
    try {
      var parsed = new URL(input);
      var candidate = parsed.searchParams.get("query_place_id") ||
        parsed.searchParams.get("placeid");
      return candidate && PLACE_ID_PATTERN.test(candidate) ? candidate : null;
    } catch (error) {
      return null;
    }
  }

  function getHost(value) {
    try {
      return new URL(value).hostname.toLowerCase().replace(/^www\./, "");
    } catch (error) {
      return "";
    }
  }

  function isGoogleRelatedUrl(value) {
    var host = getHost(value);
    return GOOGLE_REVIEW_HOSTS.indexOf(host) !== -1 ||
      host === "google.com" || host.endsWith(".google.com");
  }

  function addReviewPath(value) {
    var normalized = normalizeGoogleReviewUrl(value);
    if (normalized) return normalized;
    if (!isHttpUrl(value)) return null;
    try {
      var parsed = new URL(value);
      if (parsed.hostname !== "g.page") return null;
      parsed.pathname = parsed.pathname.replace(/\/$/, "") + "/review";
      return parsed.toString();
    } catch (error) {
      return null;
    }
  }

  function getQueryParameter(value, key) {
    try {
      return new URL(value).searchParams.get(cleanText(key));
    } catch (error) {
      return null;
    }
  }

  function buildQueryUrl(base, parameters) {
    if (!isHttpUrl(base)) return null;
    try {
      var parsed = new URL(base);
      Object.keys(parameters || {}).forEach(function (key) {
        var value = parameters[key];
        if (value !== undefined && value !== null && cleanText(value)) {
          parsed.searchParams.set(key, cleanText(value));
        }
      });
      return parsed.toString();
    } catch (error) {
      return null;
    }
  }

  function uniqueStrings(values) {
    var seen = Object.create(null);
    return (Array.isArray(values) ? values : []).reduce(function (result, value) {
      var item = cleanText(value);
      var key = item.toLowerCase();
      if (item && !seen[key]) {
        seen[key] = true;
        result.push(item);
      }
      return result;
    }, []);
  }

  function isValidPlaceId(value) {
    return PLACE_ID_PATTERN.test(cleanText(value));
  }

  var helpers = {
    cleanText: cleanText,
    isHttpUrl: isHttpUrl,
    normalizeGoogleReviewUrl: normalizeGoogleReviewUrl,
    reviewUrlFromPlaceId: reviewUrlFromPlaceId,
    extractPlaceId: extractPlaceId,
    getHost: getHost,
    isGoogleRelatedUrl: isGoogleRelatedUrl,
    addReviewPath: addReviewPath,
    getQueryParameter: getQueryParameter,
    buildQueryUrl: buildQueryUrl,
    uniqueStrings: uniqueStrings,
    isValidPlaceId: isValidPlaceId
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = helpers;
  } else {
    root.GoogleReviewUrlHelpers = helpers;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
