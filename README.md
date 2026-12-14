# nexmail push for Capacitor

App push through nexmail. Capacitor 8 and later, on every iOS and Android version
that your Capacitor version supports. In a browser every method does nothing, so the same code runs on the web.

Not released yet: the package is not published, and push is not open to every
nexmail account.

## Set up

1. In nexmail, open the brand's Sending settings, add your app under App push, and
   upload your Apple push key and Firebase files. Copy the app key (`nxa_...`).
2. `npm install @nexmail/capacitor-push`, then `npx cap sync`
3. In Xcode, under Signing & Capabilities, add Push Notifications.
4. Start it where your web app starts:

```ts
import { Nexmail } from '@nexmail/capacitor-push';

Nexmail.onError((error) => console.warn('nexmail', error));
Nexmail.initialize('nxa_...');
```

There is nothing else to do in native code: no app delegate changes on iOS, and no
`google-services.json` on Android. The iOS project must use Swift Package Manager,
as new ones do; Capacitor's `npx cap spm-migration-assistant` helps move an older
one.

Once your app can go somewhere, say what a tap does. One that started the app waits
for this:

```ts
Nexmail.onOpened((push) => {
  // Go to push.url, or use push.data.
});
```

Then ask for permission where it makes sense:

```ts
const allowed = await Nexmail.requestPermission();
```

## People

```ts
Nexmail.login(user.id, { signature }); // after sign-in, and at each start
Nexmail.logout(); // at sign-out
```

`signature` proves that this person really is that user. The app key is public, so
without one, anyone could log in with someone else's user ID and get their pushes.
Your server makes it when the person signs in and returns it with your own sign-in
response: the hex HMAC-SHA256 of the user ID, with the app's signing secret. Never
make it in the app.

On your server:

```js
// Node.js
const signature = crypto
  .createHmac('sha256', process.env.NEXMAIL_PUSH_SIGNING_SECRET)
  .update(userId) // or `${userId}\n${email}` when the app passes the email
  .digest('hex');
```

```python
# Python
signature = hmac.new(secret.encode(), user_id.encode(), hashlib.sha256).hexdigest()
```

Both work offline: the latest one is sent when the phone is back.

If nexmail should know their email, pass `email` too. The signature must then be of
the user ID, a newline and the email.

## What they do

```ts
Nexmail.identify({ firstName: 'Ana', lastName: 'Silva', properties: { plan: 'pro' } });
Nexmail.track('Workout Finished', { properties: { minutes: 32 } });
```

`login` says who the person is; `identify` adds what you know about them, so it takes
no user ID. Properties merge into what is there, a null removes one, and only a
change is sent, so you can call it at each start. `track` records an event, which
can start a flow.

Both are kept on the phone until they are sent, for up to 7 days and 500 events.
What is done before anyone signs in goes to whoever signs in next. Anything an app
says can be faked by someone determined, so send orders from your server; nexmail
refuses them from an app.

## Set up with a coding agent

Paste this into your agent, with your app key:

```text
Add nexmail push to this app. Read the README of @nexmail/capacitor-push (github.com/nexmail-ai/nexmail-capacitor) first and follow it.
My app key is nxa_...

- Install the package and run cap sync. Add the Push Notifications capability in
  Xcode. Change nothing else in native code.
- Start it where the web app starts.
- Add no google-services.json and no Firebase package.
- On the server, return a push signature with the sign-in response: the hex
  HMAC-SHA256 of the user ID, with the secret in NEXMAIL_PUSH_SIGNING_SECRET.
  Never put that secret, or an API key (nxm_...), in the app.
- Call login after sign-in and at each start while signed in, and logout at
  sign-out.
- In onOpened, send the push's url through this app's own navigation.
- Ask for permission at a moment that makes sense, not at first launch.
- Print onError, and tell me what I still have to do by hand.
```

## With @capacitor/push-notifications

Remove it. Both would ask iOS and Google for the same phone's pushes. Local
notifications (`@capacitor/local-notifications`) keep working.

## API

<docgen-index>

* [`initialize(...)`](#initialize)
* [`login(...)`](#login)
* [`logout()`](#logout)
* [`identify(...)`](#identify)
* [`track(...)`](#track)
* [`requestPermission()`](#requestpermission)
* [`onOpened(...)`](#onopened)
* [`onError(...)`](#onerror)
* [Interfaces](#interfaces)
* [Type Aliases](#type-aliases)

</docgen-index>

<docgen-api>
<!--Update the source file JSDoc comments and rerun docgen to update the docs below-->

App push through nexmail. Call `initialize` once, where your app starts.

### initialize(...)

```typescript
initialize(appKey: string, options?: NexmailInitializeOptions | undefined) => void
```

Starts the SDK.

| Param         | Type                                                                          | Description                                                  |
| ------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------ |
| **`appKey`**  | <code>string</code>                                                           | The app key from your push settings (nxa_...). It is public. |
| **`options`** | <code><a href="#nexmailinitializeoptions">NexmailInitializeOptions</a></code> |                                                              |

--------------------


### login(...)

```typescript
login(userId: string, options?: NexmailLoginOptions | undefined) => void
```

Says who uses the app, by your own user ID. Call it after sign-in and at each
start while someone is signed in.

| Param         | Type                                                                |
| ------------- | ------------------------------------------------------------------- |
| **`userId`**  | <code>string</code>                                                 |
| **`options`** | <code><a href="#nexmailloginoptions">NexmailLoginOptions</a></code> |

--------------------


### logout()

```typescript
logout() => void
```

Call it when they sign out: their pushes stop coming to this phone.

--------------------


### identify(...)

```typescript
identify(person: NexmailPerson) => void
```

What you know about whoever uses the app. Properties merge into what is
already there, and a null removes one. Call it as often as you like: only a
change is sent.

| Param        | Type                                                    |
| ------------ | ------------------------------------------------------- |
| **`person`** | <code><a href="#nexmailperson">NexmailPerson</a></code> |

--------------------


### track(...)

```typescript
track(name: string, options?: NexmailTrackOptions | undefined) => void
```

Records something the person did, which can start a flow. It is kept until it
has been sent, and what is done before anyone signs in goes to whoever signs
in next. Send orders from your server, where they cannot be made up.

| Param         | Type                                                                |
| ------------- | ------------------------------------------------------------------- |
| **`name`**    | <code>string</code>                                                 |
| **`options`** | <code><a href="#nexmailtrackoptions">NexmailTrackOptions</a></code> |

--------------------


### requestPermission()

```typescript
requestPermission() => Promise<boolean>
```

Asks to show notifications, and says whether they are allowed. The phone shows
its question once; after that this is what the person chose.

**Returns:** <code>Promise&lt;boolean&gt;</code>

--------------------


### onOpened(...)

```typescript
onOpened(handler: (notification: NexmailNotification) => void) => () => void
```

Runs when a push is tapped. A tap that started the app waits until this is
set, so set it once your app can go somewhere. There is one handler at a time.

| Param         | Type                                                                                           |
| ------------- | ---------------------------------------------------------------------------------------------- |
| **`handler`** | <code>(notification: <a href="#nexmailnotification">NexmailNotification</a>) =&gt; void</code> |

**Returns:** <code>() =&gt; void</code>

--------------------


### onError(...)

```typescript
onError(handler: ((error: NexmailError) => void) | null) => void
```

Runs when something needs fixing. Set it before `initialize`.

| Param         | Type                                                                                |
| ------------- | ----------------------------------------------------------------------------------- |
| **`handler`** | <code>((error: <a href="#nexmailerror">NexmailError</a>) =&gt; void) \| null</code> |

--------------------


### Interfaces


#### NexmailInitializeOptions

| Prop              | Type                 | Description                                                                               |
| ----------------- | -------------------- | ----------------------------------------------------------------------------------------- |
| **`clearsBadge`** | <code>boolean</code> | Whether opening the app clears the number on its icon (iOS). On unless you say otherwise. |


#### NexmailLoginOptions

| Prop            | Type                        | Description                                                                                                   |
| --------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------- |
| **`signature`** | <code>string \| null</code> | Hex HMAC-SHA256 of the user ID, made on your server with the app's signing secret. Never make it in the app.  |
| **`email`**     | <code>string \| null</code> | Their address, if nexmail should know it. The signature must then be of the user ID, a newline and the email. |


#### NexmailPerson

| Prop             | Type                                                            | Description                        |
| ---------------- | --------------------------------------------------------------- | ---------------------------------- |
| **`firstName`**  | <code>string \| null</code>                                     |                                    |
| **`lastName`**   | <code>string \| null</code>                                     |                                    |
| **`properties`** | <code><a href="#nexmailproperties">NexmailProperties</a></code> | Anything else you know about them. |


#### NexmailTrackOptions

| Prop             | Type                                                            | Description                     |
| ---------------- | --------------------------------------------------------------- | ------------------------------- |
| **`properties`** | <code><a href="#nexmailproperties">NexmailProperties</a></code> | What to record with the event.  |
| **`value`**      | <code>number</code>                                             | What it was worth, as a number. |


#### NexmailNotification

A push that was tapped.

| Prop            | Type                                                             | Description                                       |
| --------------- | ---------------------------------------------------------------- | ------------------------------------------------- |
| **`messageId`** | <code>string \| null</code>                                      | Null for a push sent without one, such as a test. |
| **`url`**       | <code>string \| null</code>                                      | Where a tap should go, exactly as it was sent.    |
| **`data`**      | <code><a href="#record">Record</a>&lt;string, unknown&gt;</code> | The `data` it was sent with.                      |


#### NexmailError

Something to fix in the app or its setup. Being offline is not one: the SDK
tries again by itself.

| Prop         | Type                                                          | Description                 |
| ------------ | ------------------------------------------------------------- | --------------------------- |
| **`code`**   | <code><a href="#nexmailerrorcode">NexmailErrorCode</a></code> |                             |
| **`event`**  | <code>string \| null</code>                                   | The event that was refused. |
| **`reason`** | <code>string \| null</code>                                   | Why nexmail refused it.     |


### Type Aliases


#### NexmailProperties

An object. A null removes the property; an undefined one is left out.

<code><a href="#record">Record</a>&lt;string, unknown&gt;</code>


#### Record

Construct a type with a set of properties K of type T

<code>{ [P in K]: T; }</code>


#### NexmailErrorCode

<code>'invalid_app_key' | 'secret_key_in_app' | 'invalid_user_id' | 'invalid_signature' | 'invalid_properties' | 'event_refused' | 'firebase_not_set_up' | 'no_push_token' | 'refused'</code>

</docgen-api>

## More

The [iOS](https://github.com/nexmail-ai/nexmail-ios) and
[Android](https://github.com/nexmail-ai/nexmail-android) SDKs do the work. Their
READMEs cover images on iOS, the notification icon on Android, an app that already
uses Firebase Cloud Messaging, and what is sent to nexmail.
