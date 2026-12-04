# Security guide (draft)

Draft text for the rewrite of `/security-review/`. Not linked from the site. Written to `docs/voice.md`.

Status, 3 December 2026:

- Opening: revised to the voice guide.
- Session 1: revised to the voice guide, with two edits from Michael.
- Session 2: first draft, not yet read by Michael.
- Sessions 3 to 6: not written.
- "If you've just been hacked": order agreed, wording not yet revised to the voice guide.

The test for every session: at each point where an app asks the reader to decide something, the guide has already said what the thing is and what to enter. Other guides stop at "use a password manager" and assume the reader knows how.

Decision points to cover:

- "Choose an account password" (session 1, step 2: covered)
- "Save your Emergency Kit" (session 1, step 4: covered)
- "Save this password?" from Apple and 1Password at once (session 1, step 5: covered)
- "Private or Shared vault?" (session 1, step 3: covered)
- "Set up two-factor: text message, app or passkey?" (session 2, step 5: covered for email; session 3 for banks)
- "Add a recovery contact" on the iPhone (session 4: not written)

To check on a real device before publishing:

- The vault names (Private and Shared) and where the 1Password app shows the Secret Key.
- Session 1, step 5, on a current iPhone. Apple renames these settings between versions.
- Whether 1Password.com still offers the Emergency Kit PDF from the profile page.
- Whether to mention 1Password recovery codes beside the organizer.

---

## Do you know someone who's been hacked?

I'm an architect, and security is outside my profession. When a family member lost his phone number and email address to a thief, I helped get every account back. Later I helped another household set up before anything went wrong. This page is a short list of what mattered most in that work. A security expert would tell you more.

## The sessions

The whole guide takes about five hours, including questions and detours.

1. Set up 1Password and the Emergency Kit (about ninety minutes)
2. Email and your phone number (about forty-five minutes)
3. Banks, cards and two-factor (about ninety minutes)
4. Credit freezes, payment apps and your iPhone (about an hour)
5. The house manual and the yearly check (about thirty minutes)
6. Your own list (as long as it takes)

---

## Session 1: Set up 1Password and the Emergency Kit

About ninety minutes. Have your phone, your computer, a printer and a pen. Keep a sheet of paper beside you for questions and for accounts you come across.

Two things interrupted this session for the families I helped: a printer that wouldn't print, and a computer too old to update. If your printer doesn't work, step 4 explains how to copy the Emergency Kit by hand. If your computer no longer receives updates from Apple or Microsoft, do this session on your phone or tablet. Replacing the computer is a separate decision.

### What a password manager is

A password manager is an app that stores a separate password for each of your accounts and types the right one for you. Here is what using one looks like. You open your bank's website on your phone. 1Password shows your bank login above the keyboard. You tap the login and confirm with your face or fingerprint. 1Password types your user name and password into the page.

You don't choose those passwords and you don't need to read them. When you create a new account somewhere, 1Password makes up a long random password and saves it. The same logins appear on your phone and your computer, because 1Password copies them between your devices.

There is one password you do choose and type yourself. 1Password calls it your account password, and it unlocks the app. Step 2 explains how to pick one.

### 1. Why 1Password

A password manager remembers a different password for every account, so that you remember one. Most accounts are lost because the owner used the same password on a second site, and thieves stole that site's list of passwords.

Apple and Google each include a password manager, and either one is far better than reusing passwords. I recommend 1Password because it comes from a separate company. If someone signs in to your Apple or Google account and changes the password, the passwords saved there are lost with the account. Passwords saved in 1Password are unaffected.

1Password charges a yearly fee and has more to learn. The larger cost is that 1Password's staff cannot reset your account password, which is why the Emergency Kit in step 4 is required. If that is more than you will keep up with, use Apple's or Google's and give every account its own password.

### 2. Choose your account password

Use a password you have never used anywhere else.

Choose three words that matter to you and that nobody could look up. Older is better: the name of a boat from decades ago, or a street you lived on as a child. Capitalize the first letter of each word. Put the same mark between the words (a dash or a period). Add a number at the start or the end, and choose a number other than your street address. The pattern looks like Windward.Marlborough.Tashmoo.1987, made with your own words.

We usually remember words from that long ago even when newer memories fade. Remembering gets harder, which is the reason for the organizers in step 3 and the Emergency Kit in step 4.

### 3. Create the account

Choose between an individual account and 1Password Families. What changes is who can restore your access. An individual account has one way back in, which is the Emergency Kit. 1Password Families adds a second way: a family member you name as an organizer can restore your access if you forget your account password.

If you choose Families, name two organizers. An organizer cannot recover their own account.

A vault is a folder of logins inside 1Password. 1Password Families starts you with two. Logins in the Private vault appear only to you. Logins in the Shared vault appear to every person in your family account.

Save everything in Private during these sessions. When you save a login, 1Password shows which vault the login will go to. Leave that set to Private until session 5.

Later you can move a login to Shared. What decides it is whether another person in the household signs in to that account. The electric company and the streaming service are common examples. Your email and your bank logins belong in Private unless the account is in both your names.

An organizer can restore your access to 1Password. An organizer cannot read the logins in your Private vault.

### 4. Print the Emergency Kit

When you sign up, 1Password includes a one-page PDF called the Emergency Kit. It has your Secret Key on it and a space for your password. Those two together open the account. 1Password doesn't keep a copy of the Secret Key or the password, so if you lose the page and forget the password the data is truly and irrecoverably gone (unless an organizer can restore your access).

Print the Emergency Kit and write your password in the space by hand. Then delete the PDF from your Downloads folder. If you emailed the PDF to yourself to print it, delete that message from your Sent folder too. Anyone who learns your email password can search your mail and read the Secret Key, which is half of what opens the account.

Do not print the Emergency Kit at a library or a copy shop, because a copy of the PDF is saved on a computer you don't control. If your printer doesn't work, the 1Password app shows your Secret Key in your account settings. Copy the Secret Key onto paper by hand. Add your sign-in email and your password to the same sheet.

Keep the page with your will and your passport. If a cleaner or a home health aide is in your house every week, consider a locked box or a small fireproof safe for the page and your other papers. That person is often alone in the room where you keep documents, and a lock means neither of you has to wonder. Give the combination to one family member, who will need it if you can't open the safe yourself.

Make a second copy and seal it in an envelope. Give the envelope to a family member or to the lawyer who holds your will. What changes is how quickly you can get it back. Whoever opens the envelope can sign in to every account you have, so choose the person you would trust with your affairs. Ask a lawyer to keep the envelope in the paper file and not to scan the page.

If you change your account password later, write the new password on both copies.

### 5. Let 1Password fill your passwords

Until you change one setting, Apple and 1Password will both offer to save each password.

On an iPhone, as of December 2026:

1. Open Settings.
2. Tap General.
3. Tap AutoFill & Passwords.
4. Turn on 1Password.
5. Turn off Passwords, which is Apple's.

The next time you sign in to a website, you should see 1Password offered above the keyboard.

Leave your old passwords where they are in Apple's Passwords app. You can delete them after session 3.

### 6. Try it on one unimportant account

Pick an account where a mistake costs nothing, such as a newspaper or a store. Change that account's password and let 1Password create the new one. Sign out of the site, then sign back in. You should see 1Password fill in the password without your typing it.

### 7. Start your list

While you do this you will notice accounts you had forgotten. Write each one on the sheet and keep going. Session 6 covers them.

**A good place to stop.** You have a 1Password account with one working login, and a printed Emergency Kit stored in two places. Nothing has been deleted from your old passwords.

---

## Session 2: Email and your phone number

About forty-five minutes. Have your phone and your computer, with 1Password working on both. You will need to sign in to your email on the web and to your phone carrier's app.

Your email and your phone number are how every other account checks that you are you. When you forget a password, the site sends a reset link to your email or a code to your phone. A person who can read your email or receive your texts can reset the passwords on your other accounts. That is why these two come before the bank.

### 1. Change your email password

Sign in to your email on the web and change the password. Let 1Password make up the new password and save it. Your phone and your computer will then ask you to sign in to mail again. Use 1Password to fill in the new password on each device.

If you have more than one email address, start with the address your bank and your other accounts send mail to.

### 2. Sign out every other device

Your email provider shows a list of the phones and computers signed in to your account. Find the list in your account's security settings. Sign out any device you don't recognize. If you can't tell which device is which, sign out all of them and sign back in on your own.

You should see only your own devices in the list afterward.

### 3. Check where a reset would go

Your email account has its own recovery address and recovery phone number. If you forget your email password, the provider sends the reset there. Many people set these years ago and forgot them.

Remove any address or number you can't reach today, such as an old work address or a landline you gave up. For the recovery address, choose a second address of your own or the address of a family member. What changes is who else could reset your email password: the family member could.

### 4. Look for forwarding rules you didn't create

A forwarding rule sends a copy of your incoming mail to another address. A thief who signs in to your email often adds one, so that copies of your mail keep arriving after you change the password.

Open your email settings on the web and look at forwarding and at filters (some providers call them rules). Delete any that you didn't create. Check the list of addresses you can send mail from, and remove any address you don't recognize. Then look in the mail app on your computer, which can have rules of its own.

### 5. Turn on two-factor for your email

Two-factor means the site asks for a second proof after your password. Your email provider will offer a few kinds. Choose a passkey if it's offered, or an authenticator app if it isn't. A passkey is saved in 1Password and needs no code. An authenticator app shows a six-digit code that changes every thirty seconds, and 1Password can do that job.

A code sent by text message is the weakest kind, because the code goes to whoever has your phone number. It is still better than a password alone. If text message is the only kind offered, step 6 matters more.

Your provider will show a set of backup codes. Print them and keep them with your Emergency Kit.

### 6. Lock your phone number

A thief can call your carrier pretending to be you and ask the carrier to move your number to a different phone. After that, your calls and texts go to the thief's phone, including the codes your bank sends.

Each carrier has a setting that blocks that move. As of December 2026:

- AT&T: Wireless Account Lock. It can only be turned on in the AT&T app, on a phone that is on your account.
- Verizon: SIM Protection and Number Lock, both in the My Verizon app.
- T-Mobile: SIM protection and port-out protection, in the T-Life app.

Turn the setting on for every line on the account. You should see the lock shown as on in the app.

The lock stays on when you buy a new phone or change carriers, so you will need to turn it off yourself first.

Set an account PIN in the carrier app if you don't have one, and save the PIN in 1Password with the carrier login.

**A good place to stop.** Your email has a new password and two-factor, and your phone number is locked. Write down anything that raised a question.

---

## If you've just been hacked (order agreed, wording not yet revised)

Use a device the attacker hasn't touched. Work in order.

1. Get your phone number back. Go to your carrier with photo ID. With no valid ID, replace it first through your state's motor vehicle office, then apply for a passport at a post office.
2. Secure your email. Change the password, sign out all other sessions, check the recovery address and phone, and remove forwarding rules and filters you didn't create.
3. Check your Apple or Google account. If you can sign in, remove devices and trusted phone numbers that aren't yours. If you can't, start the company's account recovery today, because it has a waiting period.
4. Freeze your credit at Equifax, Experian and TransUnion.
5. Report it at IdentityTheft.gov. File a police report too if a bank or carrier asks.
6. Banks and brokerages. Change passwords, review activity, turn on alerts.
7. Lock your carrier account.
8. Credit cards, then shopping sites with saved cards.

At every step, create a new password used nowhere else, save it in 1Password, and sign out other sessions.

---

## Notes for later sessions

- Carrier locks: AT&T Wireless Account Lock (AT&T app only), Verizon SIM Protection and Number Lock (My Verizon app), T-Mobile SIM protection and port-out protection.
- Two-factor: prefer passkeys, then an authenticator app. Text-message codes are weaker and better than nothing.
- Banks: keep most money at the bank with the strongest sign-in. A bank that falls back to text-message codes counts as a text-message bank.
- Payment apps (Venmo, Cash App): app lock, low balance, treat every payment as final.
- Scams: if 1Password doesn't offer the password, check the address. Never share a screen, install software or paste a command for someone who made the first contact.
- House manual: no secrets in it. Records the registered email, phone and recovery path for each account, and where ID documents are kept.
- Session 6 method for any other account: change the password, check who else has access, turn on two-factor, record the recovery path.
- Offer of help by video call: the reader does everything on their own devices. No screen control, no passwords or codes, no vault access.
