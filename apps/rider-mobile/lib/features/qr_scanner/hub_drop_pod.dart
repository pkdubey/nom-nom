class HubDropLockerPod {
  static bool verifyOtpOrQr({required String? qrSeal, required String? lockerOtp, required String expectedQr, String? expectedOtp}) {
    if (qrSeal != null && qrSeal == expectedQr) return true;
    if (lockerOtp != null && expectedOtp != null && lockerOtp == expectedOtp) return true;
    return false;
  }
}
