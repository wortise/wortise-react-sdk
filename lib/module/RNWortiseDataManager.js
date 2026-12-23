import { NativeModules } from 'react-native';
const {
  RNWortiseDataManager
} = NativeModules;
export default {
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