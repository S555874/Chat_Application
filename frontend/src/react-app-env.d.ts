/// <reference types="react-scripts" />

declare namespace NodeJS {
  interface ProcessEnv {
    REACT_APP_API_URL: string;
    REACT_APP_SOCKET_URL: string;
    REACT_APP_APP_NAME: string;
    REACT_APP_CLOUDINARY_CLOUD_NAME: string;
    REACT_APP_CLOUDINARY_UPLOAD_PRESET: string;
    REACT_APP_ENABLE_PUSH_NOTIFICATIONS: string;
    REACT_APP_ENABLE_SOUND_NOTIFICATIONS: string;
    REACT_APP_MAX_FILE_SIZE: string;
  }
}
