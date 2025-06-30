import { combineReducers } from "@reduxjs/toolkit"

import expertCategoriesSlice from "./redux/slices/expertCategoriesSlice";
import expertAvailabilitySlice from "./redux/slices/expertAvailabilitySlice";
import userSlice from "./redux/slices/userSlice";
import expertDashboardSlice from "./redux/slices/expertDashboardSlice";
import RatingSlice from "@/api/redux/slices/RatingSlice";
import ExpertSlice from "@/api/redux/slices/ExpertSlice";
import ReminderSlice from "@/api/redux/slices/ReminderSlice";
import AdminSlice from "./redux/slices/AdminSlice";
import SimulationsCategoriesSlice from "./redux/slices/SimulationsCategoriesSlice";
import OrderedSimulationSlice from "./redux/slices/OrderedSimulationSlice";
import simulationSlice from "./redux/slices/simulationSlice";
import taxReportSlice from "./redux/slices/taxReportSlice";

const rootReducer = combineReducers({
    // expertCategories: expertCategoriesSlice,
    // expertAvailability: expertAvailabilitySlice,
    // user: userSlice,
    // expertDashboard: expertDashboardSlice,
    // Rating: RatingSlice,
    // expert: ExpertSlice,
    // reminder: ReminderSlice,
    // admin: AdminSlice,
    // categories: SimulationsCategoriesSlice,
    // orderedSimulations: OrderedSimulationSlice,
    // simulations: simulationSlice,
    taxReports: taxReportSlice ,
    expertCategories: expertCategoriesSlice,
    expertAvailability: expertAvailabilitySlice,
    user: userSlice,
    expertDashboard: expertDashboardSlice,
    Rating: RatingSlice,
    expert: ExpertSlice,
    reminder: ReminderSlice,
    admin: AdminSlice,
    categories: SimulationsCategoriesSlice,
    orderedSimulations: OrderedSimulationSlice,
    simulations: simulationSlice,
})

export default rootReducer;