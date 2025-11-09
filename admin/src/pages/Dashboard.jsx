import React from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Paper,
} from '@mui/material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import ChatIcon from '@mui/icons-material/Chat';
import MessageIcon from '@mui/icons-material/Message';
import PeopleIcon from '@mui/icons-material/People';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';

// Mock data
const conversationsData = [
  { date: 'Mon', conversations: 45, messages: 230 },
  { date: 'Tue', conversations: 52, messages: 280 },
  { date: 'Wed', conversations: 61, messages: 310 },
  { date: 'Thu', conversations: 58, messages: 295 },
  { date: 'Fri', conversations: 73, messages: 380 },
  { date: 'Sat', conversations: 42, messages: 215 },
  { date: 'Sun', conversations: 38, messages: 190 },
];

const StatCard = ({ title, value, icon, color }) => (
  <Card>
    <CardContent>
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Box>
          <Typography color="textSecondary" gutterBottom variant="body2">
            {title}
          </Typography>
          <Typography variant="h4" component="h2">
            {value}
          </Typography>
        </Box>
        <Box
          sx={{
            backgroundColor: color,
            borderRadius: '50%',
            width: 56,
            height: 56,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
          }}
        >
          {icon}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

function Dashboard() {
  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Dashboard
      </Typography>
      <Typography variant="body1" color="textSecondary" gutterBottom sx={{ mb: 3 }}>
        Welcome to your chatbot admin panel
      </Typography>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Conversations"
            value="1,234"
            icon={<ChatIcon />}
            color="#667eea"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Messages"
            value="8,567"
            icon={<MessageIcon />}
            color="#764ba2"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active Users"
            value="892"
            icon={<PeopleIcon />}
            color="#f093fb"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Satisfaction"
            value="94%"
            icon={<ThumbUpIcon />}
            color="#4facfe"
          />
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Conversations & Messages
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={conversationsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="conversations"
                  stroke="#667eea"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="messages"
                  stroke="#764ba2"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Top Queries
            </Typography>
            <Box sx={{ mt: 2 }}>
              {[
                { query: 'Product pricing', count: 234 },
                { query: 'Shipping info', count: 189 },
                { query: 'Return policy', count: 156 },
                { query: 'Account setup', count: 142 },
                { query: 'Technical support', count: 128 },
              ].map((item, index) => (
                <Box
                  key={index}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mb: 2,
                    pb: 2,
                    borderBottom: index < 4 ? '1px solid #e0e0e0' : 'none',
                  }}
                >
                  <Typography variant="body2">{item.query}</Typography>
                  <Typography variant="body2" fontWeight="bold" color="primary">
                    {item.count}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Recent Conversations
            </Typography>
            <Box sx={{ mt: 2 }}>
              {[
                {
                  user: 'John Doe',
                  message: 'How much does the premium plan cost?',
                  time: '5 minutes ago',
                  status: 'Active',
                },
                {
                  user: 'Jane Smith',
                  message: 'I need help with my order',
                  time: '12 minutes ago',
                  status: 'Closed',
                },
                {
                  user: 'Bob Johnson',
                  message: 'What is your return policy?',
                  time: '25 minutes ago',
                  status: 'Closed',
                },
              ].map((conv, index) => (
                <Box
                  key={index}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    p: 2,
                    mb: 2,
                    backgroundColor: '#f8f9fa',
                    borderRadius: 2,
                  }}
                >
                  <Box>
                    <Typography variant="body1" fontWeight="bold">
                      {conv.user}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      {conv.message}
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography
                      variant="caption"
                      sx={{
                        backgroundColor:
                          conv.status === 'Active' ? '#4caf50' : '#9e9e9e',
                        color: 'white',
                        px: 1,
                        py: 0.5,
                        borderRadius: 1,
                        display: 'inline-block',
                        mb: 0.5,
                      }}
                    >
                      {conv.status}
                    </Typography>
                    <Typography variant="caption" display="block" color="textSecondary">
                      {conv.time}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default Dashboard;
