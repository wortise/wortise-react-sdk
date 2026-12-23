"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
var _reactNative = require("react-native");
const {
  RNWortiseDataManager
} = _reactNative.NativeModules;
var _default = exports.default = {
  get age() {
    return RNWortiseDataManager.getAge();
  },
  get emails() {
    return RNWortiseDataManager.getEmails();
  },
  get gender() {
    return RNWortiseDataManager.getGender();
  },
  addEmail(email) {
    RNWortiseDataManager.addEmail(email);
  },
  setAge(age) {
    RNWortiseDataManager.setAge(age);
  },
  setEmails(list) {
    RNWortiseDataManager.setEmails(list);
  },
  setGender(gender) {
    RNWortiseDataManager.setGender(gender);
  }
};
//# sourceMappingURL=RNWortiseDataManager.js.map