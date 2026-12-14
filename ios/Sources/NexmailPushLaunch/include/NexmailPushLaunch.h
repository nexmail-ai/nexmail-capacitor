#import <Foundation/Foundation.h>

/// Calls `+[NexmailPushPlugin launched]` when the app has launched. Capacitor loads
/// its plugins later, which is too late for iOS.
@interface NexmailPushLaunch : NSObject
@end
