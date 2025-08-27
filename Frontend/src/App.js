import React from "react";
import {ConfigProvider} from "antd";
import AppRoutes from "./routers/AppRoutes";
import {AuthProvider} from "./context/AuthContext";

function App() {
    return (
        <ConfigProvider>
            <AuthProvider>
                <AppRoutes/>
            </AuthProvider>
        </ConfigProvider>
    );
}

export default App;
