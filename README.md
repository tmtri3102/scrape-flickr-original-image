### 1. Clone this repository (skip if you're technical)

If you haven't already, download [Node.js](https://nodejs.org/en/download) and [Git](https://git-scm.com/install/) first.

Then open terminal, copy-paste and run these commands:

```
# Run this first
git clone https://github.com/tmtri3102/scrape-flickr-original-image.git

# Go to the path of the new folder downloaded
# Example: ~/Downloads/scrape-flickr-original-image/

# Then run: cd ~/Downloads/scrape-flickr-original-image/

# Only then run:
npm install
```

### 2. Change these 3 constant values at the beginning of the script:

| Constant          | Description                          | How to Find/Determine                                                                           |
| :---------------- | :----------------------------------- | :---------------------------------------------------------------------------------------------- |
| `USER_ID`         | The user's ID string.                | Found in the photo's URL after `/photos/`. Example: `/photos/**23961737@N07**/...`              |
| `IMAGE_ID`        | The unique ID of the specific photo. | Found in the photo's URL after the user ID. Example: `/photos/23961737@N07/**52192371326**/...` |
| `OUTPUT_FILENAME` | The name for the saved file.         | Choose any filename you want, but keep the `.jpg` extension.                                    |

### 3. Run the script

Still in the terminal that you `cd` to previously, run:

```
node scrape.js
```

That's it, you'll see a "<IMAGE_ID>\_original.jpg" file downloaded.

---

## ⚠️ What to Do If the Script Fails (RegEx Update)

If the script runs but prints an error like: **`RegEx failed to find the 'photoModel' object structure...`**, it means Flickr has changed the internal JavaScript key, and you'll need to manually inspect the source code again.

### The Fix Procedure

1.  **Get the New RegEx Key:**

    - Open the new Flickr photo's page in your browser.
    - View the page source ($\text{Ctrl} + \text{U}$ or $\text{Cmd} + \text{Option} + \text{U}$).
    - Search the source for the string `"photoModel"`.
    - If you find it, check the structure around it. We are looking for the two unique string markers that enclose the JSON object we want to capture.
    - The current robust RegEx is: `/`**`"photoModel":\s*({.*?}),\s*"photoId"`**`/s`

2.  **Modify the Script's RegEx:**

    - If, for example, you find the JSON is now enclosed by `"photoData":` and `,"photoEvents"`, you would change the line in the script to:
      ```javascript
      const PHOTO_MODEL_REGEX = /"photoData":\s*({.*?}),\s*"photoEvents"/s;
      ```
