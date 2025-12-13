import CarsOverview from "./CarsOverview";
import RecentMaintenance from "./RecentMaintenance";
import Sidebar from "../Sidebar";
import MaintenanceTimeline from "./MaintenanceTimeline";

function Dashboard() {
  return (
    <div className="flex  bg-neutral-50">
      <Sidebar />
      <div className="flex-1 p-6 space-y-6">
        <div className="flex flex-col gap-6 md:flex-row">
          <MaintenanceTimeline />
          <div className="w-full md:w-72"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="">
            <CarsOverview />
          </div>
          <div>
            <RecentMaintenance />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
