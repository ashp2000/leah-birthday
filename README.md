# Happy birthday, Leah

A mobile-first React birthday website with all seven supplied photos. Includes an envelope surprise, confetti, swipeable photo gallery, full-screen photographs, a personal letter, an interactive candle, and birthday wishes. No backend, database, or API keys are required.

## Run locally

Install Node.js 22 or newer. In this folder run:

```sh
npm install
npm run dev
```



Open the localhost address printed in the terminal.

## Make it your own

- Edit `src/content.js` for the name, greeting, letter, signature, wishes, and photo captions.
- Replace images in `public/photos/`, or change their filenames in `src/content.js`.
- Edit `src/style.css` for colors, fonts, spacing, and layout.
- Edit `src/main.jsx` for the React components and interactions.
- Change the title, description, and theme color in `index.html` when adapting it to someone else.

The wishes and letter are sample birthday copy, ready for your personal message. There is no hardcoded age or birthday date. Google Fonts is optional; the site falls back to system fonts without it.

## Build and host

```sh
npm run build
npm run preview
```

`dist/` contains the production website. Upload the contents of `dist/` to any static web host. For a host that builds from a Git repository, use build command `npm run build` and output directory `dist`. No environment variables are needed.

To create your own Git repository:

```sh
git init
git add .
git commit -m "Create Leah birthday website"
```

Then create an empty repository in your preferred Git service and follow its instructions to add a remote and push. `node_modules` and build output are intentionally ignored. The ZIP includes ready-to-host build output as well as source.

The `.openai/hosting.json` file is only for the original ChatGPT Sites deployment. You can remove it if hosting elsewhere. You own the editable frontend; no ChatGPT services are required for the website itself.
