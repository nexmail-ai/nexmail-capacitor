/** App push through nexmail. Call `initialize` once, where your app starts. */
export interface NexmailPush {
  /**
   * Starts the SDK.
   *
   * @param appKey The app key from your push settings (nxa_...). It is public.
   */
  initialize(appKey: string, options?: NexmailInitializeOptions): void;

  /**
   * Says who uses the app, by your own user ID. Call it after sign-in and at each
   * start while someone is signed in.
   */
  login(userId: string, options?: NexmailLoginOptions): void;

  /** Call it when they sign out: their pushes stop coming to this phone. */
  logout(): void;

  /**
   * What you know about whoever uses the app. Properties merge into what is
   * already there, and a null removes one. Call it as often as you like: only a
   * change is sent.
   */
  identify(person: NexmailPerson): void;

  /**
   * Records something the person did, which can start a flow. It is kept until it
   * has been sent, and what is done before anyone signs in goes to whoever signs
   * in next. Send orders from your server, where they cannot be made up.
   */
  track(name: string, options?: NexmailTrackOptions): void;

  /**
   * Asks to show notifications, and says whether they are allowed. The phone shows
   * its question once; after that this is what the person chose.
   */
  requestPermission(): Promise<boolean>;

  /**
   * Runs when a push is tapped. A tap that started the app waits until this is
   * set, so set it once your app can go somewhere. There is one handler at a time.
   *
   * @returns Stops it.
   */
  onOpened(handler: (notification: NexmailNotification) => void): () => void;

  /** Runs when something needs fixing. Set it before `initialize`. */
  onError(handler: ((error: NexmailError) => void) | null): void;
}

export interface NexmailInitializeOptions {
  /** Whether opening the app clears the number on its icon (iOS). On unless you say otherwise. */
  clearsBadge?: boolean;
}

export interface NexmailLoginOptions {
  /**
   * Hex HMAC-SHA256 of the user ID, made on your server with the app's signing
   * secret. Never make it in the app.
   */
  signature?: string | null;
  /**
   * Their address, if nexmail should know it. The signature must then be of the
   * user ID, a newline and the email.
   */
  email?: string | null;
}

export interface NexmailPerson {
  firstName?: string | null;
  lastName?: string | null;
  /** Anything else you know about them. */
  properties?: NexmailProperties;
}

export interface NexmailTrackOptions {
  /** What to record with the event. */
  properties?: NexmailProperties;
  /** What it was worth, as a number. */
  value?: number;
}

/** A push that was tapped. */
export interface NexmailNotification {
  /** Null for a push sent without one, such as a test. */
  messageId: string | null;
  /** Where a tap should go, exactly as it was sent. */
  url: string | null;
  /** The `data` it was sent with. */
  data: Record<string, unknown>;
}

export type NexmailErrorCode =
  | 'invalid_app_key'
  | 'secret_key_in_app'
  | 'invalid_user_id'
  | 'invalid_signature'
  | 'invalid_properties'
  | 'event_refused'
  | 'firebase_not_set_up'
  | 'no_push_token'
  | 'refused';

/**
 * Something to fix in the app or its setup. Being offline is not one: the SDK
 * tries again by itself.
 */
export interface NexmailError {
  code: NexmailErrorCode;
  /** The event that was refused. */
  event: string | null;
  /** Why nexmail refused it. */
  reason: string | null;
}

/** An object. A null removes the property; an undefined one is left out. */
export type NexmailProperties = Record<string, unknown>;
