import { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, limit, where } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { Trophy, Users, UserCircle, Calendar, Activity, Play, UserPlus, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const { userProfile, hasPermission } = useAuth();
  const [stats, setStats] = useState({
    tournaments: 0,
    teams: 0,
    players: 0,
    fixtures: 0,
    liveMatches: 0,
    registeredUsers: 0,
    pendingRegistrations: 0,
  });
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [upcomingMatches, setUpcomingMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const promises: Promise<any>[] = [
          getDocs(collection(db, 'tournaments')),
          getDocs(collection(db, 'teams')),
          getDocs(collection(db, 'players')),
          getDocs(collection(db, 'fixtures')),
          getDocs(query(collection(db, 'users'), where('role', 'in', ['User', 'user']))), // Users
          getDocs(query(collection(db, 'teams'), where('status', '==', 'Pending'))), // Pending Teams
        ];

        if (hasPermission('users')) {
          promises.push(getDocs(query(collection(db, 'auditLogs'), orderBy('timestamp', 'desc'), limit(10))));
        }

        const results = await Promise.all(promises);
        
        let liveMatchCount = 0;
        let upcoming: any[] = [];
        
        results[3].forEach((doc: any) => {
          const data = doc.data();
          if (data.status === 'In Progress' || data.status === 'Live') liveMatchCount++;
          if (data.status === 'Scheduled') {
            upcoming.push({ id: doc.id, ...data });
          }
        });
        
        // Sort upcoming matches by date
        upcoming.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        setUpcomingMatches(upcoming.slice(0, 5));

        setStats({
          tournaments: results[0].size,
          teams: results[1].size,
          players: results[2].size,
          fixtures: results[3].size,
          liveMatches: liveMatchCount,
          registeredUsers: results[4].size,
          pendingRegistrations: results[5].size,
        });

        if (hasPermission('users') && results.length > 6) {
          const logsIdx = promises.length - 1;
          const logs: any[] = [];
          results[logsIdx].forEach((doc: any) => {
            logs.push({ id: doc.id, ...doc.data() });
          });
          setAuditLogs(logs);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [hasPermission]);

  const statCards = [
    { name: 'Total Tournaments', value: stats.tournaments, icon: Trophy, path: '/admin/tournaments', permission: 'tournaments' },
    { name: 'Total Teams', value: stats.teams, icon: Users, path: '/admin/teams', permission: 'teams' },
    { name: 'Total Players', value: stats.players, icon: UserCircle, path: '/admin/players', permission: 'players' },
    { name: 'Total Matches', value: stats.fixtures, icon: Calendar, path: '/admin/fixtures', permission: 'fixtures' },
    { name: 'Live Matches', value: stats.liveMatches, icon: Play, path: '/admin/fixtures', permission: 'fixtures', highlight: true },
    { name: 'Registered Users', value: stats.registeredUsers, icon: UserPlus, path: '/admin/users', permission: 'users' },
    { name: 'Pending Approvals', value: stats.pendingRegistrations, icon: Clock, path: '/admin/teams', permission: 'teams', warning: true },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="w-12 h-12 border-4 border-blue-900 border-t-amber-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-sm shadow-sm border-l-4 border-amber-500 border-y border-r border-gray-200">
        <h1 className="text-3xl font-black text-blue-950 uppercase tracking-tight mb-2">
          Dashboard Overview
        </h1>
        <p className="text-gray-600 font-medium">
          Welcome back, <span className="font-bold text-gray-900">{userProfile?.name}</span>. 
          Your role is <span className="font-bold uppercase tracking-wider text-amber-600 text-sm bg-amber-50 px-2 py-0.5 rounded-sm">{userProfile?.role}</span>.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {statCards.map((stat) => (
          hasPermission(stat.permission) ? (
            <Link key={stat.name} to={stat.path} className={`bg-white overflow-hidden shadow-sm rounded-sm border hover:shadow-md transition-all group ${stat.highlight ? 'border-amber-400 bg-gradient-to-br from-white to-amber-50' : stat.warning && stat.value > 0 ? 'border-red-400 bg-gradient-to-br from-white to-red-50' : 'border-gray-200'}`}>
              <div className="p-5">
                <div className="flex items-center">
                  <div className={`flex-shrink-0 p-3 rounded-full ${stat.highlight ? 'bg-amber-100' : stat.warning && stat.value > 0 ? 'bg-red-100' : 'bg-blue-50'}`}>
                    <stat.icon className={`h-6 w-6 ${stat.highlight ? 'text-amber-600' : stat.warning && stat.value > 0 ? 'text-red-600' : 'text-blue-900'} group-hover:scale-110 transition-transform`} aria-hidden="true" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-xs font-bold text-gray-500 uppercase tracking-wider truncate">
                        {stat.name}
                      </dt>
                      <dd>
                        <div className={`text-3xl font-black uppercase tracking-tight ${stat.highlight ? 'text-amber-600' : stat.warning && stat.value > 0 ? 'text-red-600' : 'text-blue-950'}`}>
                          {stat.value}
                        </div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </Link>
          ) : null
        ))}
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Matches */}
        {hasPermission('fixtures') && (
          <div className="bg-white shadow-sm rounded-sm border border-gray-200 overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-gray-200 bg-blue-950 flex items-center justify-between">
              <h3 className="text-lg font-black text-white uppercase tracking-wider flex items-center">
                <Calendar className="w-5 h-5 mr-3 text-amber-500" />
                Upcoming Matches
              </h3>
              <Link to="/admin/fixtures" className="text-xs font-bold text-amber-500 hover:text-white uppercase tracking-wider transition-colors">View All</Link>
            </div>
            <div className="flex-1 p-0">
              {upcomingMatches.length > 0 ? (
                <ul className="divide-y divide-gray-100">
                  {upcomingMatches.map((match) => (
                    <li key={match.id} className="p-4 hover:bg-gray-50 transition-colors flex justify-between items-center">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-blue-950">{match.teamA?.name || 'TBD'} vs {match.teamB?.name || 'TBD'}</span>
                        <span className="text-xs text-gray-500 font-medium">{match.tournament?.name}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-gray-900">{new Date(match.date).toLocaleDateString()}</div>
                        <div className="text-xs text-gray-500">{match.time}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="p-8 text-center text-gray-500 font-medium">No upcoming matches scheduled.</div>
              )}
            </div>
          </div>
        )}

        {/* Audit Log Table */}
        {hasPermission('users') && (
          <div className="bg-white shadow-sm rounded-sm border border-gray-200 overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-gray-200 bg-blue-950 flex items-center justify-between">
              <h3 className="text-lg font-black text-white uppercase tracking-wider flex items-center">
                <Activity className="w-5 h-5 mr-3 text-amber-500" />
                Recent Activity
              </h3>
            </div>
            <div className="overflow-x-auto flex-1">
              <table className="min-w-full divide-y divide-gray-100">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">User</th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Action</th>
                    <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Time</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {auditLogs.length > 0 ? (
                    auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-gray-50">
                        <td className="px-6 py-3 whitespace-nowrap">
                          <div className="text-sm font-bold text-gray-900">{log.userName || 'Unknown'}</div>
                          <div className="text-xs text-gray-500">{log.userRole}</div>
                        </td>
                        <td className="px-6 py-3 text-sm text-gray-700 font-medium">{log.action}</td>
                        <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-500 text-right">
                          {log.timestamp ? new Date(log.timestamp.toDate()).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="px-6 py-8 text-center text-sm text-gray-500 font-medium">
                        No recent activity recorded.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
