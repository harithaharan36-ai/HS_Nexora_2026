import React from 'react';
import {createRoot} from 'react-dom/client';
import {MotionConfig} from 'framer-motion';
import App from '../src/App';
import OrderPage from '../src/order/OrderPage';
import AdminPage from '../src/admin/AdminPage';
import '../src/styles.css';
const view=new URLSearchParams(window.location.search).get('page');
createRoot(document.getElementById('root')).render(<React.StrictMode><MotionConfig reducedMotion="user">{view==='order'?<OrderPage/>:view==='admin'?<AdminPage/>:<App/>}</MotionConfig></React.StrictMode>);
