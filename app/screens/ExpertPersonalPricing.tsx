import { View, Text, StyleSheet, Button, TextInput, Platform, ScrollView, TouchableWithoutFeedback, Alert } from "react-native";
import RNPickerSelect from 'react-native-picker-select';
// import { Chevron } from 'react-native-shapes';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import React from "react";

import { Ionicons } from '@expo/vector-icons';


import { ProfessionalFields } from './ProfessionalFieldsData';


const ExpertPersonalPricing = () => {

    const [text, onTextChange] = React.useState('');
    const [professionalField, setProfessionalField] = React.useState('');
    const [timeForSimulation, setTiemForSimulation] = React.useState('');
    // const [timeForSimulation, setTiemForSimulation] = React.useState('');


    const PrintVasriables = () =>{
        console.log(text);
    }

    return (
        <>
            <View>
                <Text>this is expert personal pricing component</Text>
            </View>

            <View style={styles.pickerWrapper}>
                <RNPickerSelect
                    onValueChange={(value) => console.log(value)}
                    style={pickerSelectStyles}
                    useNativeAndroidPickerStyle={false}
                    items={ProfessionalFields.map((field) => ({
                        label: field.name,
                        value: field.name,
                    }))}
                    placeholder={{ label: 'Select a professional field...', value: null }}
                />
                <RNPickerSelect
                    onValueChange={(value) => console.log(value)}
                    items={[
                        { label: '30 min', value: '30 min' },
                        { label: '45 min', value: '45 min' },
                        { label: '60 min', value: '60 min' },
                    ]}
                    style={pickerSelectStyles}
                    useNativeAndroidPickerStyle={false}
                    placeholder={{ label: 'Select time for the simulation...', value: null }}
                />

                <SafeAreaProvider>
                    <SafeAreaView>
                        <TextInput
                            style={styles.input}
                            value={text}
                            onChangeText={onTextChange}
                            placeholder="Set Your Price..."
                            keyboardType="numeric"
                        />

                    </SafeAreaView>
                </SafeAreaProvider>
                <Button
                    title="SET"
                    color="#f194ff"
                    onPress={() => Alert.alert("button was clicked")}
                />


            </View>
        </>
    )
}

export default ExpertPersonalPricing;

const styles = StyleSheet.create({
    pickerWrapper: {
        width: '50%',
        alignSelf: 'center',
    },
    input: {
        height: 40,
        margin: 12,
        borderWidth: 1,
        padding: 10,
    },
})

const pickerSelectStyles = {
    inputIOS: {
        fontSize: 16,
        paddingVertical: 6,
        paddingHorizontal: 10,
        borderWidth: 1,
        borderRadius: 8,
        color: "#B22222",
        textAlign: "center" as const,
    },
    inputAndroid: {
        fontSize: 16,
        paddingVertical: 6,
        paddingHorizontal: 10,
        borderWidth: 1,
        borderRadius: 8,
        color: "#B22222",
        textAlign: "center" as const,
    },
};


















// import { StyleSheet, View, Text, TouchableOpacity, Alert } from 'react-native';
// // import { Table, TableWrapper, Row, Rows, Col, Cols, Cell } from 'react-native-table-component';

// import React from 'react';
// import { Component, ReactNode } from "react";
// import { StyleProp, TextStyle, ViewStyle } from "react-native";
// import { Table, TableWrapper } from 'react-native-table-component';


// const ExpertPersonalPricing = () => {
//     return (
//         <>
//             <View style={{
//                 flex: 1,
//                 justifyContent: 'center',
//                 alignItems: 'center',
//             }}>
//                 <Text>Personal Pricing</Text>
//                 <Text>Set Your Price For Each Field</Text>

//                 <Table style={styles.table}>
//                     <Row
//                         data={[["Service", "Price"]]}
//                         style={styles.head}
//                         textStyle={styles.text}
//                     />
//                     <Rows
//                         data={[
//                             ["Resume Review", "$50"],
//                             ["Mock Interview", "$80"],
//                             ["Career Advice", "$40"],
//                         ]}
//                         style={styles.row}
//                         textStyle={styles.text}
//                     />
//                 </Table>

//             </View>




//         </>
//     )
// }

// export default ExpertPersonalPricing;



// export interface CellProps {
//     data?: any;
//     width?: number | undefined;
//     height?: number | undefined;
//     flex?: number | undefined;
//     style?: StyleProp<ViewStyle> | undefined;
//     textStyle?: StyleProp<TextStyle> | undefined;
//     borderStyle?: StyleProp<ViewStyle> | undefined;
// }
// export class Cell extends Component<CellProps> { }



// export interface ColProps {
//     dada?: any[] | undefined;
//     style?: StyleProp<ViewStyle> | undefined;
//     width?: number | undefined;
//     heightArr?: number[] | undefined;
//     textStyle?: StyleProp<TextStyle> | undefined;
// }
// export class Col extends Component<ColProps> { }




// export interface ColsProps {
//     data?: any[] | undefined;
//     style: StyleProp<ViewStyle> | undefined;
//     widthArr?: number[] | undefined;
//     heightArr?: number[] | undefined;
//     flexArr?: number[] | undefined;
//     textStyle?: StyleProp<TextStyle> | undefined;
// }
// export class Cols extends Component<ColsProps> { }



// export interface RowProps {
//     data?: any[][] | undefined;
//     style?: StyleProp<ViewStyle> | undefined;
//     widthArr?: number[] | undefined;
//     heightArr?: number[] | undefined;
//     flexArr?: number[] | undefined;
//     textStyle?: StyleProp<TextStyle> | undefined;
// }
// export class Row extends Component<RowProps> { }



// export interface RowsProps {
//     data?: any[][] | undefined;
//     style?: StyleProp<ViewStyle> | undefined;
//     widthArr?: number[] | undefined;
//     heightArr?: number[] | undefined;
//     flexArr?: number[] | undefined;
//     textStyle?: StyleProp<TextStyle> | undefined;
// }
// export class Rows extends Component<RowsProps> { }



// export interface TableProps {
//     children?: ReactNode;
//     style?: StyleProp<ViewStyle> | undefined;
//     borderStyle?: StyleProp<ViewStyle> | undefined;
// }

// // export class Table aextends Component<TableProps> {
// //     _renderChildren(props: TableProps): ReactNode;
// // }

// export interface TableWrapperProps {
//     children?: ReactNode;
//     style?: StyleProp<ViewStyle> | undefined;
//     borderStyle?: StyleProp<ViewStyle> | undefined;
// }

// // export class TableWrapper extends Component<TableWrapperProps> {
// //     _renderChildren(props: TableWrapperProps): ReactNode;
// // }


// const styles = StyleSheet.create({
//     container: { flex: 1, padding: 16, backgroundColor: "#fff" },
//     header: { fontSize: 20, fontWeight: "bold", textAlign: "center", marginBottom: 10 },
//     subheader: { fontSize: 16, textAlign: "center", marginBottom: 20 },
//     table: { borderWidth: 1, borderColor: "#ccc" },
//     tableWrapper: { marginTop: 10 },
//     head: { height: 40, backgroundColor: "#f1f1f1" },
//     row: { flexDirection: "row", height: 40, alignItems: "center", borderBottomWidth: 1, borderBottomColor: "#ddd" },
//     text: { margin: 6, textAlign: "center" },
//     cell: { flex: 1, textAlign: "center" },
// });




