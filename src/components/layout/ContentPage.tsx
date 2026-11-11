import type { ReactNode } from "react";

import { Header } from "./Header";
import { Footer } from "./Footer";
import { Container } from "./Container";
export function ContentPage({title,intro,children}:{title:string;intro:string;children:ReactNode}) {
return <div className="homepage"><Header/><main id="main-content" className="content-page"><Container><header className="page-intro"><p className="eyebrow">GIÁO VIÊN CÔNG NGHỆ</p><h1>{title}</h1><p>{intro}</p></header>{children}</Container></main><Footer/></div>;
}
