"use client";

import { Provider } from "react-redux";
import { store } from "../redux/store";
import GlobalCallHost from "@/components/messages/GlobalCallHost";

export default function Providers({ children }) {
  return <Provider store={store}><GlobalCallHost>{children}</GlobalCallHost></Provider>;
}
