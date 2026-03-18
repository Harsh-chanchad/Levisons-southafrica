export const START_UPLOAD = `mutation startUpload(
  $namespace: FileStorageNamespace!
  $startUploadReqInput: StartUploadReqInput!
) {
  startUpload(
    namespace: $namespace
    startUploadReqInput: $startUploadReqInput
  ) {
    file_name
    file_path
    content_type
    method
    namespace
    operation
    size
    upload {
      url
      expiry
    }
    tags
  }
}
`;

export const COMPLETE_UPLOAD = `mutation completeUpload(
  $namespace: FileStorageNamespace!
  $completeUploadReqInput: CompleteUploadReqInput!
) {
  completeUpload(
    namespace: $namespace
    completeUploadReqInput: $completeUploadReqInput
  ) {
    file_name
    file_path
    content_type
    namespace
    size
    upload {
      url
      expiry
    }
    cdn {
      url
      absolute_url
      relative_url
    }
    tags
  }
}
`;
