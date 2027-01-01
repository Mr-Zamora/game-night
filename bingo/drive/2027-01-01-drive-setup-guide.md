# Connecting Human Bingo to your Google account

One-off setup, best done on a laptop, signed in to the **personal** Google account whose Drive you want to use.

This turns on two separate things:

- **Short links and a simple QR code**, for every game, however many questions it has. The script keeps the questions and settings for 14 days, and no names.
- **Photo sharing**, which you can leave off. It's always off for any game that includes the Class-safe pack.

Until this is finished, the game works as normal with the longer link.

## 1. Make the script

1. Go to [script.google.com](https://script.google.com) and choose **New project**.
2. Name it "Human Bingo photos".
3. Delete the code that's there, then paste in everything from `2027-01-01-drive-script.gs` (in this folder).
4. Press **Save**.

## 2. Get your host key

1. In the function menu at the top, choose **setup**, then press **Run**.
2. Google asks for permission. Because this is your own private script, it says it "hasn't verified this app". Check that the email address shown is yours, choose **Advanced**, then continue.
3. Google's permission covers your whole Drive, because its scripts have no simple folder-only option. This script only makes a "Human Bingo" folder and adds or replaces photos inside it.
4. Open the **Execution log** and copy your **host key**.

**Keep the host key private.** Don't put it in the repo, a chat or a message. It's what lets someone save games and open folders in your Google account.

## 3. Turn it into a web address

1. Choose **Deploy**, then **New deployment**.
2. Press the gear and choose **Web app**.
3. Set **Execute as** to **Me**, and **Who has access** to **Anyone**. Guests need this, as they don't sign in.
4. Press **Deploy** and copy the **Web app URL**. It looks like `https://script.google.com/macros/s/.../exec`.

## 4. Connect the game

1. Put the long code from the middle of that address (between `/s/` and `/exec`) into `bingo/index.html`, on the line that starts `const DRIVE_ID`. It's safe for this one to be public: it can't do anything without a game's code or your host key.
2. Open Human Bingo on the device you host from, find **Your Google script**, and paste in your host key. It's stored only in that browser.

## Using short links

- They're automatic once your host key is in. The QR screen shows the link, with **Share the link** and **Copy it** buttons.
- New guests can use a link for 14 days. Anyone who's already opened their card on that phone can keep opening it after that.
- If Google can't be reached, the game uses the longer link, and you can try again from the QR screen.

## Using photo sharing

- Tick or untick "Copy guests' selfies to my Drive" for each game.
- Guests are asked first, and can say no and still play.
- On the QR screen, **Close uploads** stops new photos arriving. Guests can still add photos to their own cards.
- A game also stops taking uploads after 14 days.
- If someone asks you to remove their photo, delete it from the folder in your Drive.

## If something goes wrong

- **Host key gets out:** run `newHostKey` in the script, then paste the new key into the game.
- **Turn everything off:** in the script, choose **Deploy**, **Manage deployments**, then **Archive**.
- **You change the script:** choose **Deploy**, **Manage deployments**, **Edit**, then **New version**. The address stays the same.
