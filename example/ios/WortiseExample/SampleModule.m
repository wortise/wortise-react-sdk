#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(SampleModule, NSObject)

RCT_EXTERN_METHOD(copyToClipboard:(NSString *)text)

RCT_EXTERN_METHOD(getAdvertisingId:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(openAdInspector:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(requestTracking:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)

@end
