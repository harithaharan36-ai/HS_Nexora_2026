import React,{Suspense,lazy} from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import App from './App';
import './styles.css';
const OrderPage=lazy(()=>import('./order/OrderPage'));
const AdminPage=lazy(()=>import('./admin/AdminPage'));
function Site(){const path=window.location.pathname.replace(/\/+$/,'')||'/';return <Suspense fallback={<div className="site-loader"><img src="/brand/emblem.webp" alt="HS Nexora"/><span>IDEAS TO INNOVATION.</span></div>}>{path==='/order'?<OrderPage/>:path==='/admin'?<AdminPage/>:<App/>}</Suspense>;}
createRoot(document.getElementById('root')).render(<React.StrictMode><MotionConfig reducedMotion="user"><Site/></MotionConfig></React.StrictMode>);
