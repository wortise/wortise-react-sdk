import Foundation
import React

final class FullscreenModuleDispatcher {

    private let lock        = NSLock()
    private var invalidated = false


    var isInvalidated: Bool {
        lock.lock()
        defer { lock.unlock() }

        return invalidated
    }


    func dispatch(reject: RCTPromiseRejectBlock? = nil, operation: @escaping () -> Void) {
        DispatchQueue.main.async { [self] in

            guard !isInvalidated else {
                reject?("E_MODULE_INVALIDATED", "The native module is no longer active", nil)
                return
            }

            operation()
        }
    }

    func invalidate(cleanup: @escaping () -> Void) {
        lock.lock()

        guard !invalidated else {
            lock.unlock()
            return
        }

        invalidated = true
        lock.unlock()

        DispatchQueue.main.async(execute: cleanup)
    }
}
