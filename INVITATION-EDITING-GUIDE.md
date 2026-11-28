# Reusing this invitation

The invitation is now driven by the JSON block near the top of `index.html`, labelled `EDIT THIS INVITATION`. Change those values for each new event; you do not need to edit the React or animation files.

## Change photos

1. Copy your background image and host photo into the `public` folder.
2. Set `heroImage` and `hostPhoto` to their public paths, for example `"/christmas-background.jpg"` and `"/our-family.jpg"`.
3. Update `hostPhotoAlt` with a short description of the people in the image.

Use the path beginning with `/`; do not include `public` in the URL. The background photo stays pinned only while the invitation hero scrolls, then releases for the next section.

## Change the event details

Edit `host`, `eventTitle`, `date`, `eventDate`, `time`, `venue`, `address`, `dressCode`, and the three message fields. Set `eventDate` as `YYYY-MM-DD`. Set `calendarStart` as an ISO date and time with its timezone offset, such as `2027-12-25T12:30:00+02:00`.

`whatsappNumber` must include the country code and digits only. `mapsDestination` can be left empty to search the address automatically, or set to a Google Maps URL.

Keep the JSON syntax intact: use double quotes around text, commas between fields, and no trailing comma after the last field. The HTML comments above the block list the editable image paths.
