import { createContext,useContext,useState,useEffect } from "react";
import api from "../api/axios";

const AuthContext = createContext();

export const AuthProvider = ({children}) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // On first load checking if we have valid token
    useEffect(() => {
        const checkUser = async () => {
            const token = localStorage.getItem('token');
            if(!token) {
                setLoading(false);
                return;
            }
            try {
                const res = await api.get('/auth/current-user');
                setUser(res.data);
            } catch(err) {
                // When invalid token interceptor will clear it automatically
                console.log(err);
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        checkUser();

    }, []);


    const login = (token, userData) => {
        localStorage.setItem('token', token);
        setUser(userData);
    };

    const logout = () =>{
        localStorage.removeItem('token');
        setUser(null);
    }


    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );

};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);