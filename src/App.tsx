import React, { useEffect } from 'react';
import { Route, Routes, BrowserRouter } from 'react-router-dom';
import HomePage from './routes/HomePage';
import AppLayout from './routes/AppLayout';
import { useStoreValue } from './useStore';
import Modal from './components/Modal';
import Alert from './components/Alert';
import CheckAuthAndNavigate from './components/CheckAuthAndNavigate';
import Prompt from './components/Prompt';
import { track } from './helpers/track';
import { TrackingEvent } from './constants';

function App() {
  const modal = useStoreValue('modal');
  const alert = useStoreValue('alert');
  const prompt = useStoreValue('prompt');

  useEffect(() => {
    track(TrackingEvent.APP_LAUNCHED);
  }, []);

  return (
    <div>
      <BrowserRouter>
        <Routes>
          <Route path="/:viewType" element={<HomePage />} />
          <Route path=":viewType/:userName" element={<AppLayout />} />
          <Route path=":viewType/:userName/:id" element={<AppLayout />} />
          <Route path="*" element={<CheckAuthAndNavigate />} />
        </Routes>
      </BrowserRouter>
      {!!modal && <Modal />}
      {!!alert && <Alert />}
      {!!prompt && <Prompt />}
    </div>
  );
}

export default App;
