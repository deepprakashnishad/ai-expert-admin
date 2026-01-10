// Re-export the hook implemented in the context to keep a simple import path
import { useAuth as _useAuth } from '../context/AuthContext';

export { _useAuth as useAuth };

export default _useAuth;
