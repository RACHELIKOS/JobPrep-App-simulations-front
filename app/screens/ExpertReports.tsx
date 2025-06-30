import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, StyleSheet, ActivityIndicator, Alert, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/api/store';
import { clearCurrentReport, fetchAndDisplayMonthlyTaxReport } from '@/api/redux/slices/taxReportSlice';
import PdfViewerWithDownload from './PDFViewOne';

export default function TaxReportsScreen() {
    const dispatch: AppDispatch = useDispatch();
    const { currentReport, isLoading, error } = useSelector((state: RootState) => state.taxReports);

    // const expertId = "67ebaef5e14ca8ff14aa23b8";
    const expertId = useSelector((state: RootState) => state.user.currentUser?._id);
    const current = useSelector((state: RootState) => state.user.currentUser);
    const expertName = current?.role==='expert' ? current.firstName : '';    const token = useSelector((state: RootState) => state.user?.token);

    const today = new Date();
    const initialMonth = today.getMonth()
    const initialYear = today.getFullYear();

    const MIN_YEAR = initialYear - 4;

    const monthsList = useMemo(() => Array.from({ length: 12 }, (_, i) => {
        const date = new Date(today.getFullYear(), i, 1);
        return {
            value: i + 1,
            label: date.toLocaleString('en-US', { month: 'long' }),
            shortLabel: date.toLocaleString('en-US', { month: 'numeric' }),
        };
    }), []);

    const [selectedMonth, setSelectedMonth] = useState<number>(initialMonth);
    const [selectedYear, setSelectedYear] = useState<number>(initialYear);

    const currentMonthYearDisplay = useMemo(() => {
        const monthObj = monthsList.find(m => m.value === selectedMonth);
        return  `${monthObj?.shortLabel || selectedMonth}/${selectedYear}`
    }, [selectedMonth, selectedYear, monthsList]);

    const handleFetchReport = useCallback(async (year: number, month: number) => {
        if (!expertId) {
            Alert.alert('Error', 'Missing expert ID.');
            return;
        }

        dispatch(clearCurrentReport());
        try {
            if (!token) {
                Alert.alert("Error", "Authentication token is missing. Please log in again.");
                return;
            }
            await dispatch(fetchAndDisplayMonthlyTaxReport({ expertId, month, year, token })).unwrap();
        } catch (err: any) {

            console.error("Failed to fetch report:", err);
        }
    }, [dispatch, expertId]);

    useEffect(() => {
        if (selectedMonth && selectedYear) {
            handleFetchReport(selectedYear, selectedMonth);
        }
        return () => {
            dispatch(clearCurrentReport());
        };
    }, [selectedMonth, selectedYear, handleFetchReport, dispatch]);

    const handlePreviousYear = useCallback(() => {
        setSelectedYear(prevYear => Math.max(MIN_YEAR, prevYear - 1));
    }, []);

    const handleNextYear = useCallback(() => {
        setSelectedYear(prevYear => Math.min(initialYear, prevYear + 1));
    }, [initialYear]);

    const handlePreviousMonth = useCallback(() => {
        setSelectedMonth(prevMonth => {
            if (prevMonth === 1) {
                if (selectedYear > MIN_YEAR) {
                    setSelectedYear(prevYear => prevYear - 1);
                    return 12;
                }
                return 1;
            }
            return prevMonth - 1;
        });
    }, [selectedYear, MIN_YEAR]);

    const handleNextMonth = useCallback(() => {
        setSelectedMonth(prevMonth => {
            if (prevMonth === 12) {
                if (selectedYear < initialYear) {
                    setSelectedYear(prevYear => prevYear + 1);
                    return 1;
                }
                return 12;
            }
            if (selectedYear === initialYear && prevMonth + 1 > initialMonth) {
                return prevMonth;
            }
            return prevMonth + 1;
        });
    }, [selectedYear, initialYear, initialMonth]);

    return (
        <View style={styles.container}>
            <View style={styles.headerContainer}>
                <Text style={styles.headerTitle}>Hi {expertName}, view your reports here:</Text>

                <View style={styles.yearNavigationRow}>
                    <TouchableOpacity onPress={handlePreviousYear} style={styles.navArrowButton} disabled={selectedYear <= MIN_YEAR}>
                        <Text style={[styles.navArrowText, selectedYear <= MIN_YEAR && styles.navArrowTextDisabled]}>←</Text>
                    </TouchableOpacity>
                    <Text style={styles.navDateText}>{selectedYear}</Text>
                    <TouchableOpacity onPress={handleNextYear} style={styles.navArrowButton} disabled={selectedYear >= initialYear}>
                        <Text style={[styles.navArrowText, selectedYear >= initialYear && styles.navArrowTextDisabled]}>→</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.monthNavigationRow}>
                    <TouchableOpacity onPress={handlePreviousMonth} style={styles.navArrowButton}
                        disabled={selectedYear === MIN_YEAR && selectedMonth === 1}>
                        <Text style={[styles.navArrowText, (selectedYear === MIN_YEAR && selectedMonth === 1) && styles.navArrowTextDisabled]}>←</Text>
                    </TouchableOpacity>
                    <Text style={styles.navDateText}>
                        {monthsList.find(m => m.value === selectedMonth)?.label}
                    </Text>
                    <TouchableOpacity onPress={handleNextMonth} style={styles.navArrowButton}
                        disabled={selectedYear === initialYear && selectedMonth === initialMonth}>
                        <Text style={[styles.navArrowText, (selectedYear === initialYear && selectedMonth === initialMonth) && styles.navArrowTextDisabled]}>→</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.contentArea}>
                <View style={styles.mainReportColumn}>
                    {isLoading ? (
                        <View style={styles.reportStatusContainer}>
                            <ActivityIndicator size="large" color="#4CAF50" />
                            <Text style={styles.statusText}>Loading report...</Text>
                        </View>
                    ) : error ? (
                        <View style={styles.reportStatusContainer}>
                            <Text style={styles.reportErrorMessage}>
                                {error}
                            </Text>
                        </View>
                    ) : currentReport ? (
                        <View style={styles.pdfViewerContainer}>
                            <Text style={styles.currentReportName}>{currentReport.name}</Text>
                            <PdfViewerWithDownload pdfUri={currentReport.uri} />
                        </View>
                    ) : (
                        <View style={styles.reportStatusContainer}>
                            <Text style={styles.reportNoDataMessage}>
                                No tax report available for {currentMonthYearDisplay}.
                            </Text>
                            {selectedMonth && selectedYear && (
                                <TouchableOpacity onPress={() => handleFetchReport(selectedYear, selectedMonth)} style={styles.retryButton}>
                                    <Text style={styles.retryButtonText}>Try Again</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    )}
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F0F2F5',
    },
    headerContainer: {
        backgroundColor: '#FFFFFF',
        paddingVertical: 15,
        paddingHorizontal: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 5,
        marginBottom: 15,
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#333333',
        textAlign: 'center',
        marginBottom: 10,
    },
    yearNavigationRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 5,
        borderBottomWidth: 1,
        borderBottomColor: '#EEEEEE',
        marginBottom: 5,
    },
    monthNavigationRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 5,
    },
    navArrowButton: {
        paddingHorizontal: 15,
        paddingVertical: 5,
    },
    navArrowText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#4CAF50',
    },
    navArrowTextDisabled: {
        color: '#CCCCCC',
    },
    navDateText: {
        fontSize: 20,
        fontWeight: '600',
        color: '#333333',
        marginHorizontal: 10,
        minWidth: 120,
        textAlign: 'center',
    },
    contentArea: {
        flex: 1,
        padding: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    mainReportColumn: {
        flex: 1,
        width: '100%',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 4,
        overflow: 'hidden',
    },
    reportStatusContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
    },
    statusText: {
        marginTop: 15,
        fontSize: 18,
        color: '#555555',
        textAlign: 'center',
    },
    reportErrorMessage: {
        fontSize: 18,
        color: '#black',
        textAlign: 'center',
        fontWeight: 'bold',
        marginBottom: 15,
        paddingHorizontal: 20,
    },
    reportNoDataMessage: {
        fontSize: 18,
        color: '#555555',
        textAlign: 'center',
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    retryButton: {
        backgroundColor: '#4CAF50', // Green for retry button
        paddingVertical: 12,
        paddingHorizontal: 25,
        borderRadius: 8,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
    },
    retryButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    pdfViewerContainer: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    currentReportName: {
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
        paddingVertical: 15,
        backgroundColor: '#E3F2FD', // Light blue background for report name
        color: '#1976D2', // Medium blue text
        borderBottomWidth: 1,
        borderBottomColor: '#90CAF9',
    },
});
