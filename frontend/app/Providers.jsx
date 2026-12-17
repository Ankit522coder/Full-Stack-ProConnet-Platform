"use client";

import { Provider } from "react-redux";
import { store } from "./redux/reducer/store";

export default function Providers({ children }) {
    return <Provider store={store}>{children}</Provider>;
}
