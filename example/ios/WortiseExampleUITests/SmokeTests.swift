import XCTest

final class SmokeTests: XCTestCase {

    private static let loadTimeout: TimeInterval = 30

    private static let maxAttempts = 2

    private static let uiTimeout: TimeInterval = 20


    private let app = XCUIApplication()


    override func setUp() {
        continueAfterFailure = false

        app.launchArguments = ["-testMode", "YES"]
        app.launch()

        XCTAssertTrue(element("load").waitForExistence(timeout: Self.uiTimeout))
    }


    func testLaunchesOnBannerScreen() {
        XCTAssertEqual(app.textFields["adUnitId"].value as? String, "test-banner")
        XCTAssertEqual(element("status").label, "Idle")
    }

    func testLoadsBanner() {
        loadUntilLoaded(tab: "Banner")
    }

    func testLoadsCollapsibleBanner() {
        loadUntilLoaded(tab: "Banner", button: "loadCollapsible")
    }

    func testLoadsInterstitial() {
        loadUntilLoaded(tab: "Interstitial")

        XCTAssertTrue(element("show").isEnabled)
    }

    func testLoadsNative() {
        loadUntilLoaded(tab: "Native")
    }

    func testLoadsRewarded() {
        loadUntilLoaded(tab: "Rewarded")

        XCTAssertTrue(element("show").isEnabled)
    }


    private func element(_ identifier: String) -> XCUIElement {
        return app.descendants(matching: .any).matching(identifier: identifier).firstMatch
    }

    private func loadUntilLoaded(tab: String, button: String = "load") {
        element("tab-\(tab)").tap()

        let finished = NSPredicate(format: "label IN %@", ["Loaded", "Failed to load"])

        for _ in 0..<Self.maxAttempts {
            element(button).tap()

            let expectation = XCTNSPredicateExpectation(predicate: finished, object: element("status"))

            _ = XCTWaiter.wait(for: [expectation], timeout: Self.loadTimeout)

            if element("status").label == "Loaded" { return }
        }

        XCTFail("Status: \(element("status").label)")
    }
}
