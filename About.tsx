import { 
  Shield, 
  Target, 
  Eye, 
  Award, 
  CheckCircle2, 
  Trophy, 
  Users, 
  MonitorPlay, 
  FileText, 
  ChevronRight, 
  Goal, 
  Star, 
  ShieldCheck,
  Heart,
  TrendingUp,
  Clock,
  Video,
  Medal
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Image from '../components/Image';

export default function About() {
  return (
    <div className="flex flex-col flex-grow bg-white">
      {/* 1. Hero Section */}
      <div className="relative bg-blue-950 py-20 md:py-32 border-b-[6px] border-amber-500 overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1518605368461-1e1e38ce8058?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80')] bg-cover bg-center"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-blue-950 to-transparent"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white uppercase tracking-tight mb-6">
            About Rising Stars Football League
          </h1>
          <p className="text-xl md:text-2xl text-amber-500 max-w-3xl mx-auto font-medium tracking-wide">
            "Building Future Champions Through Passion, Discipline, and Teamwork."
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        
        {/* 2. About RSFL */}
        <section className="mb-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="order-2 lg:order-1">
              <div className="flex items-center mb-4">
                <Shield className="h-8 w-8 text-blue-800 mr-3" />
                <h2 className="text-3xl font-black text-blue-950 uppercase tracking-wide">About RSFL</h2>
              </div>
              <div className="w-20 h-1.5 bg-amber-500 mb-8"></div>
              <div className="prose prose-lg text-gray-600 max-w-none">
                <p className="text-lg leading-relaxed text-gray-700">
                  Rising Stars Football League (RSFL) is a community-driven football organization dedicated to organizing exciting and fair football tournaments for young players. Our mission is to promote sportsmanship, teamwork, discipline, leadership, and healthy competition while creating memorable football experiences.
                </p>
              </div>
            </div>
            <div className="relative order-1 lg:order-2 group">
              <div className="absolute inset-0 bg-amber-500 transform translate-x-4 translate-y-4 rounded-sm transition-transform group-hover:translate-x-6 group-hover:translate-y-6"></div>
              <Image 
                src="https://images.unsplash.com/photo-1579952363873-27f3bade9f55?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                alt="Football players on field" 
                className="relative rounded-sm shadow-xl w-full h-[400px] object-cover z-10 border border-gray-100 transition-transform duration-500 group-hover:-translate-y-1"
              />
            </div>
          </div>
        </section>

        {/* 3. Our Mission & 4. Our Vision */}
        <section className="mb-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            
            {/* Mission Content */}
            <div className="bg-blue-50 p-10 md:p-12 rounded-sm border-t-4 border-blue-800 shadow-sm transition-all hover:shadow-md">
              <div className="bg-white w-16 h-16 rounded-full flex items-center justify-center mb-6 shadow-sm border border-blue-100">
                <Target className="h-8 w-8 text-blue-800" />
              </div>
              <h3 className="text-2xl font-black text-blue-950 uppercase tracking-wide mb-6">Our Mission</h3>
              
              <div className="grid grid-cols-1 gap-4">
                {[
                  "Promote Fair Play",
                  "Develop Young Talent",
                  "Encourage Teamwork",
                  "Build Confidence",
                  "Inspire Future Champions"
                ].map((item, index) => (
                  <div key={index} className="flex items-center bg-white p-4 rounded-sm border border-blue-100 shadow-sm">
                    <CheckCircle2 className="h-6 w-6 text-amber-500 mr-4 flex-shrink-0" />
                    <span className="font-bold text-gray-800">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Vision Content */}
            <div className="bg-amber-50 p-10 md:p-12 rounded-sm border-t-4 border-amber-500 shadow-sm transition-all hover:shadow-md flex flex-col justify-center">
              <div className="bg-white w-16 h-16 rounded-full flex items-center justify-center mb-6 shadow-sm border border-amber-100">
                <Eye className="h-8 w-8 text-amber-600" />
              </div>
              <h3 className="text-2xl font-black text-blue-950 uppercase tracking-wide mb-6">Our Vision</h3>
              <p className="text-xl text-gray-700 leading-relaxed font-medium italic">
                "Our vision is to become one of the most trusted and respected youth football organizations, creating opportunities for players to grow, compete, and succeed both on and off the field."
              </p>
            </div>
            
          </div>
        </section>

        {/* 5. Our Core Values */}
        <section className="mb-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-blue-950 uppercase tracking-wide mb-4">Our Core Values</h2>
            <div className="w-20 h-1.5 bg-amber-500 mx-auto"></div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6 lg:gap-8">
            {[
              { title: "Respect", icon: <Users className="h-8 w-8" /> },
              { title: "Integrity", icon: <ShieldCheck className="h-8 w-8" /> },
              { title: "Passion", icon: <Heart className="h-8 w-8" /> },
              { title: "Discipline", icon: <Target className="h-8 w-8" /> },
              { title: "Teamwork", icon: <Goal className="h-8 w-8" /> },
              { title: "Excellence", icon: <Trophy className="h-8 w-8" /> }
            ].map((value, index) => (
              <div key={index} className="bg-white p-8 rounded-sm border border-gray-200 shadow-sm hover:shadow-lg hover:border-amber-300 transition-all duration-300 group flex flex-col items-center text-center">
                <div className="bg-blue-50 text-blue-800 p-4 rounded-full mb-4 group-hover:bg-amber-500 group-hover:text-white transition-colors duration-300">
                  {value.icon}
                </div>
                <h4 className="text-lg font-bold text-gray-900 uppercase tracking-wider">{value.title}</h4>
              </div>
            ))}
          </div>
        </section>

        {/* 6. Why Choose RSFL? */}
        <section className="mb-24 bg-gray-50 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-20 border-y border-gray-200">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-black text-blue-950 uppercase tracking-wide mb-4">Why Choose RSFL?</h2>
              <div className="w-20 h-1.5 bg-amber-500 mx-auto"></div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[
                { title: "Professionally Organized Tournaments", icon: <Trophy className="h-6 w-6" /> },
                { title: "Fair & Transparent Rules", icon: <Shield className="h-6 w-6" /> },
                { title: "Live Match Streaming", icon: <Video className="h-6 w-6" /> },
                { title: "Real-Time Match Updates", icon: <Clock className="h-6 w-6" /> },
                { title: "Safe & Friendly Environment", icon: <Heart className="h-6 w-6" /> },
                { title: "Digital Certificates & Awards", icon: <Award className="h-6 w-6" /> },
                { title: "Modern Tournament Management", icon: <MonitorPlay className="h-6 w-6" /> }
              ].map((feature, index) => (
                <div key={index} className="bg-white p-6 border-l-4 border-blue-800 shadow-sm hover:shadow-md transition-shadow">
                  <div className="text-amber-500 mb-4">{feature.icon}</div>
                  <h4 className="font-bold text-gray-900">{feature.title}</h4>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. What We Offer */}
        <section className="mb-24">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-black text-blue-950 uppercase tracking-wide mb-4">What We Offer</h2>
            <div className="w-20 h-1.5 bg-amber-500 mx-auto"></div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[
              { title: "Football Tournaments", icon: <Trophy /> },
              { title: "League Competitions", icon: <Target /> },
              { title: "Player Registration", icon: <FileText /> },
              { title: "Live Scores", icon: <TrendingUp /> },
              { title: "Facebook Live Streaming", icon: <MonitorPlay /> },
              { title: "Match Highlights", icon: <Star /> },
              { title: "Awards & Recognition", icon: <Medal /> }
            ].map((offer, index) => (
              <div key={index} className="flex items-center p-5 bg-white border border-gray-200 rounded-sm hover:border-amber-500 transition-colors group cursor-default">
                <div className="bg-gray-100 p-3 rounded-full mr-4 text-blue-950 group-hover:bg-amber-100 group-hover:text-amber-600 transition-colors">
                  {offer.icon}
                </div>
                <span className="font-bold text-gray-800 group-hover:text-blue-950">{offer.title}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 8. Join RSFL (CTA) */}
        <section className="bg-blue-950 text-white p-12 md:p-16 lg:p-20 rounded-sm shadow-2xl relative overflow-hidden text-center">
          <div className="absolute top-0 right-0 opacity-5 transform translate-x-1/4 -translate-y-1/4">
             <Goal className="h-96 w-96 text-white" />
          </div>
          <div className="absolute bottom-0 left-0 opacity-5 transform -translate-x-1/4 translate-y-1/4">
             <Trophy className="h-96 w-96 text-white" />
          </div>
          
          <div className="relative z-10 max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-wide mb-6">
              Become Part of the <span className="text-amber-500">Rising Stars Family</span>
            </h2>
            <p className="text-xl text-gray-300 mb-10 leading-relaxed max-w-2xl mx-auto">
              Whether you're a player, team manager, or football enthusiast, RSFL welcomes you to join our growing community.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
              <Link 
                to="/register" 
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-base font-black rounded-sm text-blue-950 bg-amber-500 hover:bg-amber-400 uppercase tracking-widest transition-colors shadow-lg"
              >
                Participate Now
                <ChevronRight className="ml-2 h-5 w-5" />
              </Link>
              <Link 
                to="/contact" 
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-base font-black rounded-sm text-white bg-transparent border-2 border-white hover:bg-white hover:text-blue-950 uppercase tracking-widest transition-colors shadow-lg"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
