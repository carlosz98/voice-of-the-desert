# Plan: moving La Voz del Desierto to Firebase

Agreed with Carlos on 2026-12-10. Nothing here is built yet; this is the checklist.

## Decisions
- **Everything saves to Firebase**: accounts (Firebase Auth), all content and everything
  visitors send (Firestore), files (Storage), small server code (Cloud Functions).
- **Plan: Blaze** (needed for Storage and Functions), on the existing billing account,
  with a **$1 budget alert**. Expected cost: $0.
- **Hosting: Firebase Hosting** (GitHub Pages forwards there).
- **Launch empty**: no sample stories, songs, comments or accounts.
- **Only Felipe's own Google/Gmail account opens the panel**, enforced by Firestore rules
  (and email verification). His email and password are never written in the code.
- **Visitors only look.** Without an account people can read and watch every page, but
  they can't comment, chat, react, dedicate, request songs, call in, upload, write to
  Felipe or join the letter. All of that needs a signed-in account, and the Firestore
  rules block it too, not just the buttons. (Already live on the React demo for
  comments, uploads, messages, dedications and the letters.)
- **Felipe's panel is Spanish only** (the public site keeps ES/EN). New panel screens,
  helper drafts and panel messages only need Spanish.
- Pending from Carlos: create the project `voz-del-desierto`, add the web app `voz-web`
  with Hosting, paste the `firebaseConfig`.

## Order of work
1. **Firebase core**: Auth, Firestore, Storage, rules, Hosting; every page reads and
   writes Firestore (news, videos, songs, podcast, verses, desk notes, comments,
   dedications, messages, newsletter, uploads + approvals, profile pictures, play counts,
   login lockout). Helpers: Gemini through Firebase AI Logic; news search, YouTube info,
   song search.
2. **Music + podcast**
   - Songs are mainly **YouTube links** (full song for everyone; the YouTube player stays
     visible, as YouTube requires). Spotify only as an extra button / playlist.
   - **MP3 uploads**: Felipe's own recordings, and listener MP3s through "Subir"
     (approved by Felipe). Only music they have the right to share.
   - **Song requests**: a listener types a song → a Cloud Function searches YouTube
     (key kept secret) → they pick a result → it plays for them right away → the request
     (name + optional note, profanity-checked, a few per person per day) goes to a
     **Requests** tab in Felipe's panel, where one click adds it to the music list.
   - **Podcast**: Felipe uploads an audio file (or pastes a YouTube link) with title,
     guest, summary, photo and chapters. Later: an RSS feed for Spotify / Apple Podcasts,
     "ask Felipe" questions, add-to-calendar for the schedule.
3. **Live show ("En vivo")**
   - Felipe presses **Go live** in his panel: **camera on or audio only**, from phone or
     computer. A countdown can be set for the next show. Option to save the show as a
     podcast episode.
   - Everyone can watch/listen (LIVE badge in the menu and homepage). Only **signed-in**
     users can use the live chat, floating reactions and song requests during the show.
     Profanity filter; Felipe can remove messages and mute people in the chat.
   - **Call-in (signed-in users only)**:
     1. A signed-in listener asks to call in. The site checks their mic (and camera if
        they choose video) and confirms with them: **audio only or video**.
     2. Requests wait in a **queue**, first come first served; each person sees their
        place in line. Felipe takes them **one at a time**.
     3. When Felipe picks the next caller, he gets a **private preview only he can see**
        (their video/audio), to check nothing inappropriate is shown **before** they go
        on air.
     4. Only after Felipe **accepts** does the caller appear on the stream, **beside him**.
        He can end the call anytime, then take the next one in the queue.
   - **Felipe's on-air controls** (in his panel during the show):
     - For the caller on air: **mute their mic**, **turn off their camera**, **remove them**
       from the call (back to watching), and **block** them from calling in again.
     - For himself: **mute his mic**, **turn his camera off**, end the show.
   - **Camera off shows the profile picture**: when Felipe or a caller turns the camera off
     (or calls in audio only), their tile shows their **profile picture** and name, with
     a small ring that moves when they speak. Callers can also mute themselves and turn
     their own camera off, but only Felipe can turn their camera or mic back on after he
     muted them.
   - Built with **LiveKit** (live audio/video, free tier: confirm minutes fit a weekly
     show) + Firestore (chat, reactions, queue, who's live) + a Cloud Function that
     only lets Felipe broadcast and gives callers a token only after he accepts.
