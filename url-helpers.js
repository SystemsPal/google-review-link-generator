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


/* Additional URL, input, collection, and display helpers. */
function parseReviewUrl(value) {
  try { return new URL(String(value || "").trim()); } catch (error) { return null; }
}
function normalizeHostName(value) {
  var parsed = parseReviewUrl(value); return parsed ? parsed.hostname.toLowerCase().replace(/^www\\./, "") : "";
}
function isGoogleMapsAddress(value) {
  var host = normalizeHostName(value);
  return host === "google.com" || host.endsWith(".google.com") || host === "goo.gl" || host === "maps.app.goo.gl";
}
function extractPlaceIdFromUrl(value) {
  var parsed = parseReviewUrl(value); if (!parsed) return null;
  var id = parsed.searchParams.get("query_place_id") || parsed.searchParams.get("placeid");
  return id && /^(ChIJ|GhIJ)[A-Za-z0-9_-]{15,}$/.test(id) ? id : null;
}
function normalizePlaceIdentifier(value) {
  var id = String(value || "").trim();
  return /^(ChIJ|GhIJ)[A-Za-z0-9_-]{15,}$/.test(id) ? id : null;
}
function createMapsSearchUrl(query) {
  var q = String(query || "").trim(); if (!q) return null;
  var url = new URL("https://www.google.com/maps/search/");
  url.searchParams.set("api", "1"); url.searchParams.set("query", q); return url.toString();
}
function createMapsPlaceUrl(placeId) {
  var id = normalizePlaceIdentifier(placeId); if (!id) return null;
  var url = new URL("https://www.google.com/maps/search/");
  url.searchParams.set("api", "1"); url.searchParams.set("query_place_id", id); return url.toString();
}
function createReviewUrl(placeId) {
  var id = normalizePlaceIdentifier(placeId); if (!id) return null;
  var url = new URL("https://search.google.com/local/writereview");
  url.searchParams.set("placeid", id); return url.toString();
}
function classifyInput(value) {
  var text = String(value || "").trim();
  if (!text) return "empty";
  if (normalizeGoogleReviewUrl(text)) return "review-link";
  if (normalizePlaceIdentifier(text)) return "place-id";
  if (extractPlaceIdFromUrl(text)) return "maps-place";
  if (isGoogleMapsAddress(text)) return "google-url";
  if (/^https?:\\/\\//i.test(text)) return "other-url";
  return "unknown";
}
function validateInput(value) {
  var kind = classifyInput(value);
  return { valid: ["review-link","place-id","maps-place"].indexOf(kind) !== -1, kind: kind };
}
function normalizeInput(value) {
  var kind = classifyInput(value), text = String(value || "").trim();
  if (kind === "review-link") return normalizeGoogleReviewUrl(text);
  if (kind === "place-id") return createReviewUrl(text);
  if (kind === "maps-place") return createReviewUrl(extractPlaceIdFromUrl(text));
  return null;
}
function normalizeWhitespace(value) { return String(value || "").replace(/\\s+/g, " ").trim(); }
function truncateLabel(value, limit) {
  var text = normalizeWhitespace(value), max = Math.max(0, Number(limit) || 0);
  return text.length > max ? text.slice(0, Math.max(0, max - 1)) + "…" : text;
}
function uniqueValues(values) {
  var seen = Object.create(null);
  return (Array.isArray(values) ? values : []).filter(function (value) {
    var key = String(value || "").trim().toLowerCase();
    if (!key || seen[key]) return false; seen[key] = true; return true;
  });
}
function uniqueNormalizedReviewUrls(values) {
  return uniqueValues((Array.isArray(values) ? values : []).map(normalizeInput).filter(Boolean));
}
function summarizeInputs(values) {
  var list = Array.isArray(values) ? values : [];
  return list.reduce(function (result, value) {
    var kind = classifyInput(value); result.total++;
    result[kind] = (result[kind] || 0) + 1;
    if (validateInput(value).valid) result.valid++; else result.invalid++;
    return result;
  }, { total: 0, valid: 0, invalid: 0 });
}
function makeQrText(value) { return normalizeInput(value); }
function getQrTextLength(value) { var text = makeQrText(value); return text ? text.length : 0; }
function getQrComplexity(value) {
  var length = getQrTextLength(value);
  return !length ? "invalid" : length < 80 ? "low" : length < 180 ? "medium" : "high";
}
function createShareMessage(value, businessName) {
  var url = normalizeInput(value); if (!url) return null;
  var name = normalizeWhitespace(businessName);
  return name ? "Please share your experience with " + name + ": " + url : "Please leave us a Google review: " + url;
}
function createQrFilename(value) {
  var name = normalizeWhitespace(value).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return (name || "google-review") + "-qr.png";
}
function stripTracking(value) {
  var parsed = parseReviewUrl(value); if (!parsed) return null;
  Array.from(parsed.searchParams.keys()).forEach(function (key) {
    if (/^(utm_|gclid$|fbclid$)/i.test(key)) parsed.searchParams.delete(key);
  });
  parsed.hash = ""; return parsed.toString();
}
function getUrlHost(value) { return normalizeHostName(value); }
function isHttps(value) { var parsed = parseReviewUrl(value); return !!parsed && parsed.protocol === "https:"; }
function addHttps(value) {
  var text = String(value || "").trim(); if (!text) return null;
  return /^https?:\\/\\//i.test(text) ? text.replace(/^http:/i, "https:") : "https://" + text;
}
function getQueryValue(value, key) {
  var parsed = parseReviewUrl(value); return parsed ? parsed.searchParams.get(key) : null;
}
function setQueryValue(value, key, item) {
  var parsed = parseReviewUrl(value); if (!parsed) return null;
  parsed.searchParams.set(String(key), String(item)); return parsed.toString();
}
function removeQueryValue(value, key) {
  var parsed = parseReviewUrl(value); if (!parsed) return null;
  parsed.searchParams.delete(String(key)); return parsed.toString();
}
function getPathParts(value) {
  var parsed = parseReviewUrl(value); return parsed ? parsed.pathname.split("/").filter(Boolean) : [];
}
function isReviewPath(value) {
  var parts = getPathParts(value); return parts.length > 0 && parts[parts.length - 1] === "review";
}
function cleanReviewUrl(value) {
  var url = normalizeInput(value); if (!url) return null;
  var parsed = parseReviewUrl(url); if (!parsed) return null;
  parsed.hash = ""; return parsed.toString();
}
function compareReviewUrls(first, second) {
  var a = cleanReviewUrl(first), b = cleanReviewUrl(second);
  return !a || !b ? "invalid" : a === b ? "same" : "different";
}
function fingerprintReviewUrl(value) {
  var text = cleanReviewUrl(value); if (!text) return null;
  var hash = 2166136261;
  for (var i = 0; i < text.length; i++) { hash ^= text.charCodeAt(i); hash = Math.imul(hash, 16777619); }
  return (hash >>> 0).toString(16);
}
function sortReviewUrls(values) { return uniqueNormalizedReviewUrls(values).sort(); }
function groupInputs(values) {
  return (Array.isArray(values) ? values : []).reduce(function (groups, value) {
    var kind = classifyInput(value); if (!groups[kind]) groups[kind] = []; groups[kind].push(value); return groups;
  }, {});
}
function findDuplicateInputs(values) {
  var seen = Object.create(null), duplicates = [];
  (Array.isArray(values) ? values : []).forEach(function (value) {
    var normalized = normalizeInput(value); if (!normalized) return;
    if (seen[normalized]) duplicates.push(value); else seen[normalized] = true;
  });
  return duplicates;
}
function filterValidInputs(values) { return (Array.isArray(values) ? values : []).filter(function (x) { return validateInput(x).valid; }); }
function filterInvalidInputs(values) { return (Array.isArray(values) ? values : []).filter(function (x) { return !validateInput(x).valid; }); }
function mapInputs(values, callback) { return (Array.isArray(values) ? values : []).map(function (x, i) { return callback(x, i); }); }
function chunkList(values, size) {
  var list = Array.isArray(values) ? values : [], n = Math.max(1, Math.floor(Number(size) || 1)), out = [];
  for (var i = 0; i < list.length; i += n) out.push(list.slice(i, i + n)); return out;
}
function countByKind(values) {
  return (Array.isArray(values) ? values : []).reduce(function (out, x) {
    var key = classifyInput(x); out[key] = (out[key] || 0) + 1; return out;
  }, {});
}
function createInputRecord(value, label) {
  var result = validateInput(value); if (!result.valid) return null;
  return { input: String(value).trim(), normalized: normalizeInput(value), kind: result.kind, label: truncateLabel(label || "", 100) };
}
function createInputReport(values) {
  var list = Array.isArray(values) ? values : [];
  return { summary: summarizeInputs(list), kinds: countByKind(list), duplicates: findDuplicateInputs(list) };
}
function escapeText(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
  });
}
function safeJson(value) { try { return JSON.stringify(value); } catch (error) { return ""; } }
function parseJson(value, fallback) { try { return JSON.parse(value); } catch (error) { return fallback == null ? null : fallback; } }
function isPlainRecord(value) { return !!value && Object.prototype.toString.call(value) === "[object Object]"; }
function pickRecordFields(value, fields) {
  var out = {}; if (!isPlainRecord(value)) return out;
  (Array.isArray(fields) ? fields : []).forEach(function (key) { if (Object.prototype.hasOwnProperty.call(value,key)) out[key] = value[key]; });
  return out;
}
function omitBlankFields(value) {
  var out = {}; if (!isPlainRecord(value)) return out;
  Object.keys(value).forEach(function (key) { if (String(value[key] == null ? "" : value[key]).trim()) out[key] = value[key]; });
  return out;
}
function countText(value) { return Array.from(String(value == null ? "" : value)).length; }
function isWithinLimit(value, limit) { return countText(value) <= Math.max(0, Number(limit) || 0); }
function normalizeBusinessLabel(value) { return truncateLabel(value, 120); }
function createBusinessLinkData(name, input) {
  var url = normalizeInput(input), label = normalizeBusinessLabel(name);
  return url && label ? { businessName: label, reviewUrl: url } : null;
}
function makeCopyPayload(value) { var url = normalizeInput(value); return url ? { text: url, type: "text/plain" } : null; }
function makeDiagnostics(value) {
  return { kind: classifyInput(value), valid: validateInput(value).valid, host: getUrlHost(value),
    placeId: extractPlaceIdFromUrl(value), normalized: normalizeInput(value), fingerprint: fingerprintReviewUrl(value) };
}
