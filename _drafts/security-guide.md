# Security guide (draft)

Draft text for the rewrite of `/security-review/`. Not linked from the site. Written to `docs/voice.md`.

Status, 4 December 2026:

- Opening: revised to the voice guide.
- Session 1: restructured (unnumbered lead-in, action-only numbering, expanded device setup for iPhone, Android, Mac/Windows, and phone-only) and edited for cadence.
- Session 2: edited for cadence, multi-action checklists, Gmail/iCloud overlap, and SMS fallback removal.
- Sessions 3 to 6: drafted from a Gemini draft, edited for facts and the voice guide, unsupported claims removed. Not yet edited line by line for cadence.
- "If you've just been hacked": order agreed, no-ID branch in step 1, wording revised.
- "If you want help walking through it": drafted.

The test for every session: at each point where an app asks the reader to decide something, the guide has already said what the thing is and what to enter. Other guides stop at "use a password manager" and assume the reader knows how.

Decision points to cover:

- "Choose an account password" (session 1, step 1: covered)
- "Private or Shared vault?" (session 1, step 2: covered)
- "Save your Emergency Kit" (session 1, step 3: covered)
- "Save this password?" from Apple, Google, or a browser and 1Password at once (session 1, step 4: covered)
- "Set up two-factor: text message, app or passkey?" (session 2, step 5: covered for email; session 3 for banks)
- "Add a recovery contact" on the iPhone (session 4, step 4: covered)

To check on a real device before publishing:

- The vault names (Private and Shared) and where the 1Password app shows the Secret Key.
- Session 1, step 4, on a current iPhone, Android phone (including Chrome on Android), and Mac/Windows browser. Companies rename these settings between versions.
- Whether 1Password.com still offers the Emergency Kit PDF from the profile page.
- Session 4 menu paths: Venmo and Cash App app locks, iPhone Stolen Device Protection, Android Theft protection, and iPhone Account Recovery → Add Recovery Contact.
- The three bureau freeze URLs in session 4, step 1.

---

## Do you know someone who's been hacked?

I'm an architect, and security is outside my profession. When a family member lost his phone number and email address to a thief, I helped get every account back. Later I helped another household set up before anything went wrong. This page is a short list of what mattered most in that work. A security expert would tell you more.

## The sessions

The whole guide takes about six hours, including questions and detours. You can follow it with an iPhone or an Android phone, alongside a Mac or Windows computer if you use one. If you have no computer, or if your computer is too old to receive updates from Apple or Microsoft, do the whole guide on your phone or tablet.

1. Set up 1Password and the Emergency Kit (about ninety minutes)
2. Email and your phone number (about forty-five minutes)
3. Banks, cards and two-factor (about ninety minutes)
4. Credit freezes, payment apps and your phone (about an hour)
5. The house manual and the yearly check (about an hour)
6. Your own list (as long as it takes)

---

## Session 1: Set up 1Password and the Emergency Kit

About ninety minutes. Have your phone (iPhone or Android), your computer if you use one, a printer, and a pen. Keep a sheet of paper beside you for questions and for accounts you come across.

Two things interrupted this session for the families I helped: a printer that wouldn't print, and a computer too old to update. If your printer doesn't work, step 3 explains how to copy the Emergency Kit by hand. If your computer no longer receives updates from Apple or Microsoft, leave it out and work on your phone or tablet. Replacing the computer is a separate decision.

### What a password manager does, and why 1Password

A password manager is an app that stores a separate password for every account and types the right one for you, so you only have to remember one password yourself. Most accounts are lost because the owner reused the same password on a second site, and thieves stole that site's list of passwords.

Here is what using one looks like. You open your bank's website on your phone, and 1Password shows your bank login above the keyboard. You tap the login, confirm with your face or fingerprint, and 1Password types your user name and password into the page. When you create a new account somewhere, 1Password makes up a long random password and saves it. The same logins appear on every device where you sign in to 1Password.

There is one password you choose and type yourself, which 1Password calls your account password. It unlocks the app, and step 1 explains how to pick one.

Apple and Google each include a password manager, and either one is far better than reusing passwords. I recommend 1Password because it comes from a separate company. If someone signs in to your Apple or Google account and changes the password, the passwords saved there are lost with the account, while passwords saved in 1Password stay safe.

1Password charges a yearly fee and has more to learn. The larger cost is that 1Password's staff cannot reset your account password, which is why the Emergency Kit in step 3 is required. If that is more than you will keep up with, use Apple's or Google's password manager and give every account its own password.

### 1. Choose your account password

Use a password you have never used anywhere else.

Choose three words that matter to you and that nobody could look up. Older is better, such as the name of a boat from decades ago or a street you lived on as a child. Capitalize the first letter of each word, put the same mark between them (a dash or a period), and add a number at the start or the end other than your street address. The pattern looks like Windward.Marlborough.Tashmoo.1987, made with your own words.

We usually remember words from that long ago even when newer memories fade. Remembering still gets harder over time, which is the reason for the organizers in step 2 and the Emergency Kit in step 3.

### 2. Create the account

Choose between an individual account and 1Password Families. An individual account has one way back in, which is the Emergency Kit. 1Password Families adds a second way: a family member you name as an organizer can restore your access if you forget your account password.

If you choose Families, name two organizers, because an organizer cannot recover their own account.

Inside 1Password, a vault is a folder of logins. 1Password Families starts you with two: logins in the Private vault appear only to you, while logins in the Shared vault appear to every person in your family account. When you save a login, 1Password shows which vault it will go to. Leave that set to Private during these sessions.

Later, in session 5, you can move a login to Shared if another person in the household signs in to that account (the electric company and the streaming service are common examples). Your email and your bank logins belong in Private unless the account is in both your names. An organizer can restore your access to 1Password, but an organizer cannot read the logins in your Private vault.

### 3. Print the Emergency Kit

When you sign up, 1Password includes a one-page PDF called the Emergency Kit. It has your Secret Key on it and a space for your password. Those two together open the account. 1Password doesn't keep a copy of the Secret Key or the password, so if you lose the page and forget the password the data is truly and irrecoverably gone (unless an organizer can restore your access).

Do not print the Emergency Kit at a library or a copy shop, because a copy of the PDF is saved on a computer you don't control. If your printer doesn't work, open the 1Password app, find your Secret Key in your account settings, and copy the Secret Key, your sign-in email, and your password onto paper by hand.

Follow these steps to save and store the kit:

1. Print the Emergency Kit (or copy it by hand) and write your account password in the space.
2. Delete the PDF from your Downloads folder.
3. If you emailed the PDF to yourself to print it, delete that message from your Sent folder too. Anyone who learns your email password can search your mail and read the Secret Key, which is half of what opens the account.
4. Put the first copy with your will and your passport.
5. Make a second copy, seal it in an envelope, and give the envelope to a family member or to the lawyer who keeps your will. Ask a lawyer to keep the envelope in the paper file and not to scan the page.

Between a family member and a lawyer, the difference is how quickly you can get the envelope back. Whoever opens it can sign in to every account you have, so choose the person you would trust with your affairs.

If a cleaner or a home health aide is in your house every week, keep the home copy in a locked box or a small fireproof safe. That person is often alone in the room where you keep documents, and a lock means neither of you has to wonder. A locked box stops casual access; a fireproof safe also protects your will and passport in a fire. Give the combination to one family member, who will need it if you can't open the safe yourself.

If you change your account password later, write the new password on both copies.

### 4. Set up 1Password on your devices

Until you turn off each device's built-in password manager, your phone or browser and 1Password will both offer to save each password. Install 1Password on the devices you actually use, then follow the steps for each one.

#### On an iPhone or iPad (as of December 2026)

1. Install the 1Password app from the App Store and sign in.
2. Open Settings.
3. Tap General.
4. Tap AutoFill & Passwords.
5. Turn on AutoFill Passwords and Passkeys.
6. Turn on 1Password.
7. Turn off Passwords, which is Apple's.

The next time you sign in to a website or app, you should see 1Password offered above the keyboard.

#### On an Android phone or tablet (as of December 2026)

1. Install the 1Password app from the Google Play Store and sign in.
2. In 1Password, tap your account picture at the top right, then tap Settings.
3. Tap Autofill.
4. Tap Open Settings, then choose 1Password as your autofill service.
5. Back in 1Password's Autofill settings, turn on Show filling suggestions.

If you browse with Chrome on Android, open Chrome, tap the three dots at the top right, tap Settings, tap Autofill services, choose Autofill using another service, and tap Restart Chrome. The next time you tap a sign-in box, you should see 1Password offered above the keyboard.

#### On a Mac or Windows computer (as of December 2026)

If you don't use a computer, skip this part.

1. Install the 1Password app on your Mac or Windows PC and sign in.
2. Install the 1Password browser extension for the browser you use (Safari, Chrome, Edge, or Firefox).
3. Click the 1Password button in your browser's toolbar, open Settings, choose General, and turn on Make 1Password the default password manager in this browser.
4. If you use Safari on a Mac, also open Safari in the menu bar, choose Settings, click AutoFill, and uncheck User names and passwords.

When you visit a sign-in page, you should see the 1Password icon inside the username and password boxes, without your browser popping up its own "Save password?" prompt.

Leave your old passwords where they are in Apple's Passwords app, Google Password Manager, or your browser. Session 3, step 5 covers when to delete them.

### 5. Try it on one unimportant account

Pick an account where a mistake costs nothing, such as a newspaper or a store. Change that account's password and let 1Password create the new one. Sign out of the site, then sign back in. You should see 1Password fill in the password without your typing it.

### 6. Start your list

While you do this you will notice accounts you had forgotten. Write each one on the sheet and keep going. Session 6 covers them.

**A good place to stop.** You have a 1Password account working on your devices, one saved login you tested, and a printed Emergency Kit stored in two places. Nothing has been deleted from your old passwords.

---

## Session 2: Email and your phone number

About forty-five minutes. Have your phone, and your computer if you use one, with 1Password working on each. You will need to sign in to your email on the web and to your phone carrier's app.

Your email and your phone number are how every other account checks that you are you. When you forget a password, a site sends a reset link to your email or a code to your phone, which means anyone who can read your email or receive your texts can reset the passwords on your other accounts. That is why these two come before the bank.

### 1. Change your email password

Sign in to your email on the web and change the password, letting 1Password make up the new password and save it. If you have more than one email address, start with the address your bank and your other accounts send mail to.

Your phone and your computer will ask you to sign in to mail again, so use 1Password to fill in the new password on each device. If you use Gmail or iCloud Mail, changing your email password also changes your Google or Apple account password, so other apps on your phone may ask you to sign in too.

### 2. Sign out every other device

In your email account's security settings, find the list of phones and computers currently signed in. Sign out any device you don't recognize. If you can't tell which device is which, sign out all of them and sign back in on your own.

You should see only your own devices in the list afterward.

### 3. Check where a reset would go

When you forget your email password, your provider sends a reset to the recovery address or phone number saved in your account. Most people typed those in years ago and haven't checked them since.

Open your account's recovery settings and remove any address or number you can't reach today, such as an old work email or a landline you gave up. For the recovery address, use a second email of your own or a family member's address. A family member's address lets them help you back in if you're locked out, which also means they can reset your email password.

### 4. Look for forwarding rules you didn't create

A thief who signs in to your email often adds a forwarding rule so copies of your incoming mail keep arriving even after you change the password. Open your email settings on the web and check four places:

1. Look at Forwarding and delete any address you didn't add.
2. Look at Filters (some providers call them Rules) and delete any rule you didn't create.
3. Check the list of addresses you can send mail from, and remove any address you don't recognize.
4. If you use a mail app on your computer, check its rules too, because a desktop mail app can have rules of its own.

### 5. Turn on two-factor for your email

Two-factor means a site asks for a second proof after your password. Your email provider will offer a few kinds. Choose a passkey if it's offered, or an authenticator app if it isn't. A passkey is saved in 1Password and needs no code; an authenticator app shows a six-digit code that changes every thirty seconds, and 1Password can do that job too.

A code sent by text message is the weakest kind, because the code goes to whoever has your phone number. Once your passkey or authenticator app is working, turn off text-message sign-in if your email provider lets you. If text message is the only kind offered, it is still better than a password alone, and step 6 matters more.

Your provider will show a set of backup codes. Print them and keep them with your Emergency Kit.

### 6. Lock your phone number

A thief can call your carrier pretending to be you and ask the carrier to move your number to a different phone. After that, your calls and texts go to the thief's phone, including the codes your bank sends.

Each carrier has a setting that blocks that move. As of December 2026:

- AT&T: Wireless Account Lock. It can only be turned on in the AT&T app, on a phone that is on your account.
- Verizon: SIM Protection and Number Lock, both in the My Verizon app.
- T-Mobile: SIM protection and port-out protection, in the T-Life app.

Turn the setting on for every line on the account, and check that the app shows the lock as on. The lock stays on when you buy a new phone or change carriers, so you will need to turn it off yourself first.

Set an account PIN in the carrier app if you don't have one, and save the PIN in 1Password with the carrier login.

**A good place to stop.** Your email has a new password and two-factor, and your phone number is locked. Write down anything that raised a question.

---

## Session 3: Banks, cards and two-factor

About ninety minutes. Have your phone, your computer if you use one, your credit and debit cards, and your sheet of paper.

Start with the accounts that hold the most money (your main checking account, savings, and retirement or brokerage accounts), then move on to credit cards.

### 1. Give every bank, brokerage and card its own password

Sign in to each financial account one at a time and follow these steps:

1. Change the password, letting 1Password make up the new password and save it in your Private vault.
2. In the account's security settings, find the list of signed-in devices or sessions, and sign out any you don't recognize.
3. Check that the email address and phone number on the account are the ones you secured in session 2.

If you have a joint account, keep the login in Private for now. Session 5 covers moving shared logins to the Shared vault.

### 2. Turn on the strongest two-factor each bank offers

Banks differ in what they offer, so your choices will vary from one to the next.

Choose a passkey if the bank offers one, or an authenticator app if it doesn't, and save it in the bank's login in 1Password. Choose text-message codes only when the bank offers nothing else. If a bank shows you backup codes, print them and keep them with your Emergency Kit.

If you use more than one bank, check how each one signs you in. A bank that lets you use an authenticator app but still falls back to text-message codes counts as a text-message bank, because a thief who takes your phone number can still get in. If you have two banks and one has stronger sign-in than the other, keep most of your money at the stronger one.

### 3. Turn on transaction alerts

In each bank and card's notification settings, turn on push or text alerts for withdrawals, transfers, card charges and password changes. Set the dollar amount as low as the bank allows. A low amount means more alerts, and it also means a stolen card or an unauthorized transfer shows up on your phone the same day, rather than on next month's statement.

You should see a test alert, or an alert for your next purchase, on your phone.

### 4. Follow three rules against scams

A strong password and two-factor stop a thief from breaking in alone, so scammers try to get you to let them in. Three rules stop the common attempts:

1. If 1Password doesn't offer your saved password on a sign-in page, stop and look at the web address. 1Password checks the exact address before offering a login, so a lookalike page won't get it. Some real banks sign you in on a second address, so the silence doesn't prove the page is fake. If you can't tell, close the page and type the bank's address yourself.
2. Never read a two-factor code to anyone who called, texted or emailed you first, even if caller ID shows your bank's name. Hang up and call the number printed on the back of your card.
3. Never share your screen, install remote-access software, or paste a command into your computer for someone who contacted you first. No real bank or tech company asks you to do that.

### 5. Delete your old saved passwords

Once you've signed in to your email, banks and cards with 1Password for a week or two, delete the old copies saved in Apple's Passwords app, Google Password Manager or your web browser. The old copies are a second place a thief could find your old passwords, and the week or two gives you a fallback while you get used to 1Password.

**A good place to stop.** Your banks, brokerages and credit cards each have their own password in 1Password, the strongest two-factor each one offers, and transaction alerts turned on.

---

## Session 4: Credit freezes, payment apps and your phone

About an hour. Have your phone and your computer if you use one. Each credit bureau will ask for your Social Security number and your current address, and it may ask questions about past addresses or old loans to check that you are you.

### 1. Freeze your credit at all three bureaus

A credit freeze stops lenders from checking your credit report, which keeps a thief from opening a new card or loan in your name. Placing, lifting and removing a freeze is free under federal law, and a freeze doesn't change your credit score or your existing cards.

Each bureau will offer paid products such as "credit lock" or credit monitoring while you sign up. Skip those and choose the free **Security Freeze** or **Credit Freeze**.

Create an account at each bureau, saving each login in 1Password with its own password and two-factor:

1. Equifax (equifax.com/personal/credit-report-services/credit-freeze)
2. Experian (experian.com/help/credit-freeze)
3. TransUnion (transunion.com/credit-freeze)

Place a freeze at each bureau. You should see your report shown as frozen on the account page. When you apply for a loan, a new card or an apartment later, sign back in and lift the freeze for a few days.

Two smaller bureaus also accept freezes. ChexSystems is checked when someone opens a new bank account in your name, and NCTUE is checked for new phone and utility accounts. Freezing them adds two more logins to keep, in exchange for blocking those two kinds of new account.

### 2. Lock down payment apps

A payment sent in Venmo or Cash App is like handing over cash: once it goes through, getting it back is hard or impossible. Keep the balance in these apps low or at zero, and treat every payment as final. Zelle runs inside your bank's app, so your bank's sign-in protects it, and its payments are just as final.

Turn on the app lock, so nobody who picks up your unlocked phone can open the app or send money. As of December 2026:

- **Venmo (iPhone or Android):** Open Venmo, tap the **Me** tab, tap the **Settings** gear, tap **Face ID & Passcode** (iPhone) or **Passcode & biometric unlock** (Android), and turn on Passcode.
- **Cash App (iPhone or Android):** Open Cash App, tap your profile picture, tap **Security**, tap **Security Lock**, and turn it on.

You should be asked for your face, fingerprint or passcode the next time you open the app. Save each payment app's login and PIN in 1Password.

### 3. Protect your phone

Your phone opens your email, your banking apps and 1Password, so a thief who has your phone and your passcode can get far. Check that your phone uses a passcode of at least six digits and has automatic software updates turned on.

On an iPhone, turn on Stolen Device Protection. With it on, changing your Apple Account password or turning off Find My away from home needs your face or fingerprint, and some changes wait an hour, so a thief who watched you type your passcode can't take over the account. As of December 2026:

1. Open Settings.
2. Tap Face ID & Passcode (or Touch ID & Passcode).
3. Tap Stolen Device Protection.
4. Turn on Stolen Device Protection.

On an Android phone, open Settings, tap Google, tap All services, tap Theft protection, and turn on the settings there. Check that Find Hub (formerly Find My Device) and your screen lock are turned on too.

### 4. Add a recovery contact (iPhone or iPad)

A recovery contact is a person who can help you back into your Apple Account if you forget your password or lose your devices. Their device shows a six-digit code, and you enter it to start the recovery. They can't see your photos, messages or anything else in your account.

The person needs an Apple device with a recent version of iOS, iPadOS or macOS, and must be 13 or older. Choose between someone in your household and someone who lives elsewhere. Someone at home is easy to reach, but a fire or a break-in that takes your phone may take theirs. Someone in another house is safe from that, at the cost of a phone call when you need the code.

As of December 2026:

1. Open Settings and tap your name at the top.
2. Tap Sign-In & Security.
3. Tap Account Recovery.
4. Tap Add Recovery Contact and choose the person.

The person gets a request on their device and has to accept it. You should see their name under Account Recovery once they do.

If you use an Android phone, check that your Google Account has a recovery email and phone number you can reach today. You did this in session 2 if Gmail is your main email.

**A good place to stop.** Your credit is frozen at all three bureaus, your payment apps ask for a lock to open, and your phone and your Apple or Google account have a way back in if you're locked out.

---

## Session 5: The house manual and the yearly check

About an hour, longer if your household has many bills. Have your computer or a notebook, your Emergency Kit, and the sheet of accounts you started in session 1.

### 1. Move household logins to your Shared vault

If you set up 1Password Families in session 1, look through the logins in your Private vault. Move a login to the Shared vault only if another person in your household signs in to that account, such as the electric company, the internet provider or a streaming service. Leave your email, your bank accounts and your phone carrier in Private unless the account is in both your names.

### 2. Start a house manual, with no secrets in it

A house manual is one document that lets a spouse or family member run the household if you are sick, traveling or unable to. Keep **no passwords and no PINs** in it; those stay in 1Password. For cards and accounts, write only the last four digits.

Include four things:

1. **Bills and utilities:** each company, the email and phone number registered on the account, whether autopay is on, and which bank account or card pays it (with the card's expiration date).
2. **Recovery map:** which email address and phone number each major account sends its password resets to.
3. **Where papers are kept:** your passport, a copy of your driver's license, your will and your Emergency Kit, and who has the second sealed copy of the kit.
4. **Household contacts:** your insurance agent, lawyer, property tax website, and the people who do regular maintenance or cleaning.

You can start from the house manual template (`/security-review/house_manual_template`). Print a copy to keep with your household papers, and share a digital copy (such as a shared Apple Note or Google Doc) with the family member who would step in.

### 3. Put a yearly check on your calendar

Phones, banks and cards change over a year, and each change can leave an old phone number or an expired card behind. Put a recurring thirty-minute event on your calendar once a year (tax time or your birthday works) and check four things:

1. Both copies of your Emergency Kit are where you left them and show your current account password.
2. Your 1Password organizers, your Apple recovery contact and your email recovery address are still the right people.
3. Your house manual lists any new accounts, replaced cards and changed providers.
4. Your phone and computer have no pending software updates.

**A good place to stop.** Your shared logins are sorted, a family member has a map of how the household runs without any passwords in it, and your yearly check is on the calendar.

---

## Session 6: Your own list

As long as it takes. Don't try to finish this in one sitting. Do three to five accounts at a time over the next couple of weeks, using the sheet you started in session 1.

Start with the accounts where a break-in costs the most: shopping sites with saved cards (Amazon, Target, Apple), health insurance and medical portals, government accounts (Social Security, IRS, Medicare), and cloud storage (iCloud, Google Drive, Dropbox).

For each account on your list, follow the same four steps:

1. Change the password, letting 1Password make up the new password and save it.
2. Check who else has access and which devices are signed in, and sign out any you don't recognize.
3. Turn on two-factor (a passkey or an authenticator app, or text message if that is all the site offers).
4. If a family member would ever need the account, add its registered email, phone number and recovery path to your house manual.

When you finish your list, keep going as you find more. Any time you sign in to an old account you had forgotten, let 1Password replace the password and save it.

**You're done.** Every account you've touched has its own password in 1Password, your email and phone number are locked down, your credit is frozen, and your family has a manual to work from.

---

## If you've just been hacked

Use a phone or computer the attacker hasn't touched, and work in order.

1. **Get your phone number back.** Go to your carrier's store with photo ID. If you don't have valid photo ID on hand, jump to steps 4 and 6 right away so your credit and banks are locked while you replace your ID through your state's motor vehicle office and apply for a passport at a post office.
2. **Secure your email.** Change the password, sign out every other device, check your recovery address and phone number, and delete any forwarding rules or filters you didn't create.
3. **Check your Apple or Google account.** If you can sign in, remove devices and trusted phone numbers that aren't yours. If you can't sign in, start the company's account recovery today, because it has a waiting period.
4. **Freeze your credit** at Equifax, Experian and TransUnion.
5. **Report the theft** at IdentityTheft.gov. File a police report too if a bank or carrier asks for one.
6. **Lock down banks and brokerages.** Change every password, review recent activity, and turn on transaction alerts.
7. **Lock your carrier account** (AT&T Wireless Account Lock, Verizon SIM Protection and Number Lock, or T-Mobile SIM protection and port-out protection) and set an account PIN.
8. **Secure credit cards, then shopping sites** that have saved cards.

At every step, create a new password used nowhere else, save it in 1Password, and sign out all other devices.

---

## If you want help walking through it

Six hours of account settings is a slog, whether you're doing it for yourself or helping a parent. I offer sessions by video call where we go through these steps together at your pace.

You do every click on your own devices. I never control your screen, never ask for a password or a verification code, and never see your 1Password vault. If that would help, get in touch through the email link on the site.
