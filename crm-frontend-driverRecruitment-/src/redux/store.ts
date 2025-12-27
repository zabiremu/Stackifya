import { configureStore } from '@reduxjs/toolkit';
// Import your reducers here
import authReducer from './features/registration/slice'
import verificationReducer from './features/emailverification/slice'
import loginReducer from './features/login/slice'
import ClientReducer from './features/client/slice'
import RoleReducer from './features/role/slice'
import ClientIndustryReducer from './features/clientIndustry/slice'
import candidateReducer from './features/candidate/slice'
import candidateClassReducer from './features/candidate/class/slice'
import candidateAreaReducer from './features/candidate/area/slice'
import candidateRoleReducer from './features/candidate/role/slice'
import candidateIndustryReducer from './features/candidate/industry/slice'
import jobReducer from './features/job/slice'
import notificationReducer from './features/notification/slice'
import formReducer from './features/form/slice'
import profileFormReducer from './features/profile-form/slice'
export const store = configureStore({
  reducer: {
     auth: authReducer,
     verification: verificationReducer,
     login: loginReducer,
     client: ClientReducer,
     role: RoleReducer,
     clientIndustry: ClientIndustryReducer,
     candidate: candidateReducer,
     candidateClass: candidateClassReducer,
     candidateArea: candidateAreaReducer,
     candidateRole: candidateRoleReducer,
     candidateIndustry: candidateIndustryReducer,
     job : jobReducer,
     notification : notificationReducer,
     form: formReducer,
     profileForm: profileFormReducer
  },
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;