const axios = require("axios");
const fs = require("fs");

// --- Your Target Information ---
const USER_ID = "23961737@N07";
const IMAGE_ID = "52192371326";
const OUTPUT_FILENAME = `${IMAGE_ID}_original.jpg`;
// -------------------------------

const MAIN_PHOTO_URL = `https://www.flickr.com/photos/${USER_ID}/${IMAGE_ID}/`;
// The Referer must be the page containing the photo
const REFERER_URL = MAIN_PHOTO_URL;

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/100.0.4896.127 Safari/537.36",
  Referer: REFERER_URL,
};

// **FINAL ROBUST REGEX**: Targets the "photoModel" object, which contains all size data.
// It looks for '"photoModel":' followed by an open brace, and captures all content
// until the closing brace of the photoModel object is found, right before ',"photoId":'.
const PHOTO_MODEL_REGEX = /"photoModel":\s*({.*?}),\s*"photoId"/s;
const REGEX_CAPTURE_GROUP = 1;

async function getOriginalImageUrl(htmlContent) {
  console.log("2. Extracting embedded photo JSON data using RegEx...");

  // --- Step 1: Extract the raw photoModel JSON string ---
  console.log(`2a. Attempting to match: ${PHOTO_MODEL_REGEX}`);
  const modelMatch = htmlContent.match(PHOTO_MODEL_REGEX);

  if (!modelMatch || modelMatch.length < 2) {
    throw new Error(
      "RegEx failed to find the 'photoModel' object structure. The key has likely changed again."
    );
  }

  const rawModelJson = modelMatch[REGEX_CAPTURE_GROUP];
  console.log(
    `2b. RegEx SUCCESS. Extracted raw JSON snippet (first 100 chars): ${rawModelJson.substring(
      0,
      100
    )}...`
  );

  // --- Step 2: Parse the JSON and navigate to the Original size ---
  try {
    const photoModel = JSON.parse(rawModelJson);

    // The original URL is stored under the 'sizes' object, with key 'o'
    const originalSize = photoModel.sizes.o;

    // Flickr URLs sometimes start with '//'. Prepend 'https:' for a valid download URL.
    let fullDownloadUrl = originalSize.url;
    if (fullDownloadUrl.startsWith("//")) {
      fullDownloadUrl = "https:" + fullDownloadUrl;
    }

    if (!originalSize || !fullDownloadUrl) {
      throw new Error(
        "JSON parsed, but could not find the 'o' (Original) size URL in the model."
      );
    }

    return fullDownloadUrl;
  } catch (e) {
    console.error(`2c. Error parsing extracted JSON: ${e.message}`);
    throw new Error(
      "Extracted data is malformed or the JSON path to 'sizes.o' is wrong."
    );
  }
}

async function findAndDownloadOriginal() {
  let directDownloadUrl = null;

  try {
    // 1. Fetch the MAIN photo page HTML
    console.log(`1. Fetching main photo page: ${MAIN_PHOTO_URL}`);
    const mainResponse = await axios.get(MAIN_PHOTO_URL, { headers: HEADERS });

    // 2 & 3. Get the direct URL
    directDownloadUrl = await getOriginalImageUrl(mainResponse.data);

    console.log(`4. Found Original image URL: ${directDownloadUrl}`);

    // --- 5. Download the file ---
    console.log(`5. Downloading Original image (14352x10812 file)...`);

    const imageResponse = await axios.get(directDownloadUrl, {
      responseType: "stream",
      headers: HEADERS,
      maxRedirects: 5,
    });

    // Check Content Type
    const contentType = imageResponse.headers["content-type"];
    if (!contentType || !contentType.startsWith("image/")) {
      // If this returns HTML, the download failed due to a 403 or other restriction.
      throw new Error(
        `Download failed. Server returned non-image content (Type: ${contentType}).`
      );
    }

    // --- 6. Save the image file ---
    const writer = fs.createWriteStream(OUTPUT_FILENAME);
    imageResponse.data.pipe(writer);

    return new Promise((resolve, reject) => {
      writer.on("finish", () => {
        console.log(
          `\n✅ SUCCESS! Original size image saved as: ${OUTPUT_FILENAME}`
        );
        resolve();
      });
      writer.on("error", reject);
    });
  } catch (error) {
    console.error(`\n🚨 An unexpected error occurred:`);
    if (error.response) {
      console.error(`HTTP Status Code: ${error.response.status}`);
      console.error(`Failed URL: ${directDownloadUrl || MAIN_PHOTO_URL}`);
    } else {
      console.error(`Error Message: ${error.message}`);
    }
    console.log(
      "\nIf the download failed, the Referer header is usually the issue, or the image is restricted."
    );
  }
}

findAndDownloadOriginal();
