# Our Little World

A cozy pixel-art birthday adventure for Palak, built with React, TypeScript, Vite, and Phaser.

## Run locally

```sh
npm install
npm run dev
```

## Validate and build

```sh
npm run lint
npm run build
npm run preview
```

## Controls

- Move with WASD or the arrow keys.
- Press E or Space near a person, entrance, or hidden letter.
- Use the on-screen controls on touch devices.
- Interior scenes also provide a Back to Neighbourhood button.

Route progress, the current scene and player position, cake and gift choices, activity progress, shopping purchases, and found letters are saved in browser localStorage. The title screen offers Continue when saved game data is available; Start over asks for confirmation and clears only this game's saved keys.

## Personalize the gift

- Edit the birthday message and add personal media paths in `src/data/birthdaySurprise.ts`.
- Add real photographs and video under `public/`, then set `photoSrc` and `videoSrc` to their public paths.
- Replace the editable placeholder notes in `src/data/loveLetters.ts`.
- Add or change memory gallery placeholders in `src/data/memories.ts`.

No personal photographs, video, or real-life memories are included by default.

## Deploy to Netlify

The repository includes `netlify.toml` with the Vite build command, `dist` publish directory, and SPA fallback routing.

1. Push the project to a Git provider.
2. In Netlify, choose **Add new site → Import an existing project** and select the repository.
3. Keep the detected build command `npm run build` and publish directory `dist`, then deploy.

The project is static and does not need a backend or environment variables.
