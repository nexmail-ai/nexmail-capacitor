#import "NexmailPushLaunch.h"
#import <UIKit/UIKit.h>

@protocol NexmailPushLaunched
+ (void)launched;
@end

@implementation NexmailPushLaunch

+ (void)load {
  [[NSNotificationCenter defaultCenter] addObserverForName:UIApplicationDidFinishLaunchingNotification
                                                    object:nil
                                                     queue:nil
                                                usingBlock:^(NSNotification *_) {
                                                  Class<NexmailPushLaunched> plugin =
                                                      NSClassFromString(@"NexmailPushPlugin");
                                                  [plugin launched];
                                                }];
}

@end
