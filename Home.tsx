import { Link } from 'react-router-dom';
import { ArrowRight, Trophy, Users, Calendar } from 'lucide-react';
import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { Team } from '../types';
import { useSettings } from '../contexts/SettingsContext';
import { useAuth } from '../contexts/AuthContext';
import { User, LogIn, UserPlus } from 'lucide-react';
import Image from '../components/Image';


export default function Home() {
  const [teams, setTeams] = useState<Team[]>([]);
  const { settings } = useSettings();
  const { currentUser, userProfile } = useAuth();

  useEffect(() => {
    let isMounted = true;
    const fetchTeams = async () => {
      try {
        const q = query(collection(db, 'teams'), orderBy('name', 'asc'), limit(4));
        const querySnapshot = await getDocs(q);
        if (isMounted) {
          const teamsData: Team[] = [];
          querySnapshot.forEach((doc) => {
            teamsData.push({ id: doc.id, ...doc.data() } as Team);
          });
          setTeams(teamsData);
        }
      } catch (error) {
        console.warn("Could not fetch teams. This may be due to missing Firestore permissions.", error);
      }
    };
    fetchTeams();
    return () => { isMounted = false; };
  }, []);

  return (
    <div className="flex flex-col flex-grow">
      {/* Hero Section */}
      <section className="relative h-[80vh] min-h-[600px] flex items-center justify-center">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url("${settings.heroBackgroundImage || 'https://images.unsplash.com/photo-1518605368461-1e1e38ce8058?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80'}")` }}
        >
          <div className="absolute inset-0 bg-blue-950/70 mix-blend-multiply"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-blue-950 via-blue-950/40 to-transparent"></div>
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto mt-16 flex flex-col items-center">
          {settings.websiteLogo ? (
            <Image src={settings.websiteLogo} alt={`${settings.shortName} Logo`} className="h-32 w-auto md:h-40 object-contain mb-6 drop-shadow-xl" />
          ) : (
            <Image src="/(RSFL)%20Football%20League%20LOGO%20(2).png" alt="RSFL Logo" className="h-32 w-32 md:h-40 md:w-40 object-contain mb-6 drop-shadow-xl" />
          )}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-white uppercase tracking-tight mb-4 drop-shadow-lg">
            {settings.heroTitle}
          </h1>
          <p className="text-xl md:text-3xl text-gray-200 font-medium mb-10 tracking-wide uppercase">
            {settings.heroSubtitle}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {settings.heroButtons && settings.heroButtons.length > 0 ? (
               settings.heroButtons.map((btn, idx) => (
                  <Link 
                     key={idx}
                     to={btn.url} 
                     className={`w-full sm:w-auto font-bold py-4 px-8 rounded-sm uppercase tracking-widest transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 flex items-center justify-center ${idx === 0 ? 'bg-amber-500 hover:bg-amber-400 text-blue-950' : 'bg-transparent border-2 border-white text-white hover:bg-white hover:text-blue-950'}`}
                  >
                     {btn.label}
                  </Link>
               ))
            ) : (
               <>
                  <Link 
                     to="/tournaments" 
                     className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 text-blue-950 font-bold py-4 px-8 rounded-sm uppercase tracking-widest transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 flex items-center justify-center"
                  >
                     <Trophy className="mr-2 h-5 w-5" />
                     View Tournaments
                  </Link>
                  <Link 
                     to="/live" 
                     className="w-full sm:w-auto bg-transparent border-2 border-white text-white hover:bg-white hover:text-blue-950 font-bold py-4 px-8 rounded-sm uppercase tracking-widest transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 flex items-center justify-center"
                  >
                     Watch Live
                  </Link>
               </>
            )}
          </div>

          {!currentUser && (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8 pt-8 border-t border-blue-800/50 w-full max-w-md">
              <Link
                to="/login"
                className="w-full sm:w-auto bg-transparent border-2 border-white text-white hover:bg-white hover:text-blue-950 font-bold py-3 px-6 rounded-sm uppercase tracking-widest transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 flex items-center justify-center"
              >
                <LogIn className="mr-2 h-5 w-5" />
                Login
              </Link>
              <Link
                to="/register"
                className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 text-blue-950 font-bold py-3 px-6 rounded-sm uppercase tracking-widest transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 flex items-center justify-center"
              >
                <UserPlus className="mr-2 h-5 w-5" />
                Sign Up
              </Link>
            </div>
          )}

        </div>
      </section>

      {/* About Preview Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-black text-blue-950 uppercase tracking-wide mb-6">
                {settings.aboutTitle}
              </h2>
              <div className="w-20 h-1.5 bg-amber-500 mb-8"></div>
              <p className="text-lg text-gray-600 mb-6 leading-relaxed whitespace-pre-wrap">
                 {settings.aboutDescription || "The Rising Stars Football League (RSFL) is dedicated to nurturing young talent and providing a platform for competitive, fair, and exciting football."}
              </p>
              <Link 
                to="/about" 
                className="inline-flex items-center text-blue-700 font-bold uppercase tracking-wider hover:text-amber-500 transition-colors"
              >
                Learn More <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-6 rounded-sm border border-gray-200 shadow-sm text-center transform transition-transform hover:-translate-y-1">
                <Trophy className="h-12 w-12 text-amber-500 mx-auto mb-4" />
                <h3 className="font-bold text-blue-950 text-xl uppercase tracking-wider mb-2">Tournaments</h3>
                <p className="text-gray-500 text-sm">Competitive youth leagues and cup competitions.</p>
              </div>
              <div className="bg-blue-950 p-6 rounded-sm shadow-sm text-center transform transition-transform hover:-translate-y-1">
                <Users className="h-12 w-12 text-amber-500 mx-auto mb-4" />
                <h3 className="font-bold text-white text-xl uppercase tracking-wider mb-2">Teams</h3>
                <p className="text-gray-400 text-sm">Top academies and youth clubs in the region.</p>
              </div>
              <div className="bg-amber-500 p-6 rounded-sm shadow-sm text-center transform transition-transform hover:-translate-y-1">
                <Calendar className="h-12 w-12 text-blue-950 mx-auto mb-4" />
                <h3 className="font-bold text-blue-950 text-xl uppercase tracking-wider mb-2">Fixtures</h3>
                <p className="text-blue-900 text-sm text-opacity-80 font-medium">Regular matches and live updates.</p>
              </div>
              <div className="bg-gray-50 p-6 rounded-sm border border-gray-200 shadow-sm text-center transform transition-transform hover:-translate-y-1 flex flex-col items-center justify-center">
                 <Link to="/gallery" className="text-blue-700 font-bold uppercase tracking-wider hover:text-amber-500 flex flex-col items-center">
                   <ArrowRight className="h-10 w-10 mb-2" />
                   View Media Gallery
                 </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Teams */}
      <section className="py-20 bg-gray-100 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12 border-b-2 border-gray-300 pb-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-black text-blue-950 uppercase tracking-wide">Featured Teams</h2>
            </div>
            <Link to="/teams" className="text-blue-700 font-bold uppercase tracking-wider hover:text-amber-500 flex items-center transition-colors">
              View All <ArrowRight className="ml-1 h-5 w-5" />
            </Link>
          </div>
          
          {teams.length === 0 ? (
             <div className="text-center py-12 text-gray-500 font-bold uppercase tracking-wider">No teams registered yet.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {teams.map((team) => (
                <Link key={team.id} to={`/teams/${team.id}`} className="group bg-white rounded-sm border border-gray-200 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden">
                  <div className="h-32 bg-blue-950 relative">
                     <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                  </div>
                  <div className="px-6 pb-6 relative pt-12">
                    <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 p-2 bg-white rounded-full border-4 border-gray-100 shadow-md">
                      <Image src={team.logo || "https://via.placeholder.com/150"} alt={team.name} className="w-16 h-16 object-contain" />
                    </div>
                    <h3 className="text-center font-bold text-lg text-blue-950 uppercase tracking-wider group-hover:text-amber-500 transition-colors line-clamp-1">{team.name}</h3>
                    <p className="text-center text-gray-500 text-sm mt-1 mb-4">{team.shortName || 'FC'}</p>
                    <div className="flex justify-between items-center text-xs text-gray-500 font-medium border-t border-gray-100 pt-3">
                       <span className="uppercase tracking-widest">{team.squad?.length || 0} Players</span>
                       <span className="uppercase tracking-widest">Active</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
