import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useUserStore } from './store/user';

export default function OAuth2Page() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fetchMe = useUserStore((state) => state.fetchMe);

  useEffect(() => {
    const token = searchParams.get('token');

    if (!token) {
      navigate('/login', { replace: true });
      return;
    }

    localStorage.setItem('token', token);
    fetchMe()
      .then((user) => navigate("/home", { replace: true }))
      .catch((err) => {console.log(err); navigate('/login', { replace: true })});
  }, [searchParams, navigate, fetchMe]);

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#241F1A]">
      <p className="font-body text-sm text-white/50">Entrando...</p>
    </div>
  );
}