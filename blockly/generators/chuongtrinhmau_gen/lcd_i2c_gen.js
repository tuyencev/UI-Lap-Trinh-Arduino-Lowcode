//www.technozone51.fr

'use strict';

goog.provide('Blockly.Blocks.lcd_i2c');

goog.require('Blockly.Blocks');
goog.require('Blockly.Types');

//lcdinit OK
if (!Blockly.Arduino.loops_) {
  Blockly.Arduino.loops_ = {};
  
}

Blockly.Arduino['lcd_595_init'] = function(block) {
  const data = block.getFieldValue('DATA');
  const clock = block.getFieldValue('CLOCK');
  const latch = block.getFieldValue('LATCH');

  // Thêm thư viện nếu chưa có
  Blockly.Arduino.includes_['include_lcd595'] = '#include <LiquidCrystal595.h>';

  // Khai báo biến
  Blockly.Arduino.definitions_['define_lcd595'] = `LiquidCrystal595 lcd(${data}, ${clock}, ${latch});`;

  // Thêm hàm setup
  Blockly.Arduino.setups_['lcd595_begin'] = 'lcd.begin(16, 2);';

  return '';
};
Blockly.Arduino['lcd_595_print'] = function(block) {
  const row = block.getFieldValue('ROW');
  const text = Blockly.Arduino.valueToCode(block, 'TEXT', Blockly.Arduino.ORDER_ATOMIC);

  return `lcd.setCursor(0, ${row});\nlcd.print(${text});\n`;
};

Blockly.Arduino['eeprom_put'] = function(block) {
  const variable = Blockly.Arduino.variableDB_.getName(block.getFieldValue('VAR'), Blockly.Variables.NAME_TYPE);
  const address = block.getFieldValue('ADDRESS');
  Blockly.Arduino.includes_['eeprom'] = '#include <EEPROM.h>';
  return 'EEPROM.put(' + address + ', ' + variable + ');\n';
};


Blockly.Arduino['eeprom_get'] = function(block) {
  const variable = Blockly.Arduino.variableDB_.getName(block.getFieldValue('VAR'), Blockly.Variables.NAME_TYPE);
  const address = block.getFieldValue('ADDRESS');

  Blockly.Arduino.includes_['eeprom'] = '#include <EEPROM.h>';
  return 'EEPROM.get(' + address + ', ' + variable + ');\n';
};




Blockly.Arduino['motor_controller'] = function (block) {
  const pin1 = block.getFieldValue("MOTOR_FWD");
  const pin2 = block.getFieldValue("MOTOR_REV");
  const pin3 = block.getFieldValue("MOTOR_BREAK");
  const count = block.positionCount_;
  let code = '';

  // Motor pin setup
  Blockly.Arduino.definitions_['MOTOR_FWD'] = `const int MOTOR_FWD = ${pin1};`;
  Blockly.Arduino.definitions_['MOTOR_REV'] = `const int MOTOR_REV = ${pin2};`;
   Blockly.Arduino.definitions_['MOTOR_BREAK'] = `const int MOTOR_BREAK = ${pin3};`;
  Blockly.Arduino.setups_['setup_MOTOR_FWD'] = `pinMode(MOTOR_FWD, OUTPUT);`;
  Blockly.Arduino.setups_['setup_MOTOR_REV'] = `pinMode(MOTOR_REV, OUTPUT);`;
 Blockly.Arduino.setups_['setup_MOTOR_BREAK'] = `pinMode(MOTOR_BREAK, OUTPUT);`;
// Lấy logic chạy thuận
const logic = block.getFieldValue("FORWARD_LOGIC");

// Gắn đúng logic HIGH/LOW hoặc LOW/HIGH
Blockly.Arduino.definitions_['motorForward'] =
  logic === "HIGH_LOW_LOW" ?
`void motorForward() {
  digitalWrite(MOTOR_FWD, HIGH);
  digitalWrite(MOTOR_REV, LOW);
  digitalWrite(MOTOR_BREAK, LOW);
}` :
`void motorForward() {
  digitalWrite(MOTOR_FWD, LOW);
  digitalWrite(MOTOR_REV, HIGH);
  digitalWrite(MOTOR_BREAK, LOW);
}`;

Blockly.Arduino.definitions_['motorBackward'] =
  logic === "HIGH_LOW_LOW" ?
`void motorBackward() {
  digitalWrite(MOTOR_FWD, LOW);
  digitalWrite(MOTOR_REV, HIGH);
  digitalWrite(MOTOR_BREAK, LOW);
}` :
`void motorBackward() {
  digitalWrite(MOTOR_FWD, HIGH);
  digitalWrite(MOTOR_REV, LOW);
  digitalWrite(MOTOR_BREAK, LOW);
}`;
Blockly.Arduino.definitions_['motorStop'] =

`void motorStop() {
  digitalWrite(MOTOR_FWD, LOW);
  digitalWrite(MOTOR_REV, LOW);
  digitalWrite(MOTOR_BREAK, HIGH);
}` 
  // Vị trí stop/start
  for (let i = 1; i <= count; i++) {
    const startPin = block.getFieldValue(`START_VT${i}`);
    const stopPin = block.getFieldValue(`STOP_VT${i}`);

    Blockly.Arduino.definitions_[`pin_start_vt${i}`] = `const int pin_start_vt${i} = ${startPin};`;
    Blockly.Arduino.definitions_[`pin_stop_vt${i}`] = `const int pin_stop_vt${i} = ${stopPin};`;
   
  
    Blockly.Arduino.setups_[`setup_start_vt${i}`] = `pinMode(pin_start_vt${i}, INPUT);`;
    Blockly.Arduino.setups_[`setup_stop_vt${i}`] = `pinMode(pin_stop_vt${i}, INPUT);`;
    Blockly.Arduino.setups_[`checkvegoc`]=`if(digitalRead(pin_stop_vt1)==1){motorBackward();}`

    code += `int start_vt${i} = digitalRead(pin_start_vt${i});\n`;
    code += `int stop_vt${i} = digitalRead(pin_stop_vt${i});\n`;
  }

  for(let i=1;i<=10;i++)
  {
     Blockly.Arduino.definitions_[`vt${i}`] = `int vt${i} = 0;`;
  }

  // Reset tất cả nếu stop_vt1
  code += `if(stop_vt1==0){\n`;
  code += `  motorStop();\n`;
  for (let i = 1; i <= 10; i++) {
    code += `  vt${i} = 0;\n`;
  }
  code += `}\n`;

  // Logic từng vị trí
  if (count >= 1) {
    code += `if((start_vt1==0)&&(vt1==0)){\n  vt1=1;\n  motorForward();\n}\n`;
  }
  if (count >= 2) {
    code += `if((start_vt1==0)&&(vt1==1)&&(vt2==1)){\n  motorBackward();\n}\n`;
    code += `if((stop_vt2==0)&&(vt2==0)){\n  motorStop();\n  vt2=1;\n}\n`;
    code += `if((start_vt2==0)&&(vt2==1)){\n  motorBackward();\n}\n`;
  }
  for (let i = 3; i <= count; i++) {
    code += `// Vị trí ${i}\n`;
    code += `if((stop_vt${i}==0)&&(vt${i}==1)){\n  motorStop();\n  vt${i}=2;\n}\n`;
    code += `if((start_vt${i}==0)&&(vt2==1)&&(vt${i}==2)){\n  motorBackward();\n}\n`;
    code += `if((start_vt${i}==0)&&(vt2==1)&&(vt${i}==0)){\n  motorForward();\n  vt${i}=1;\n}\n`;
  }

  return code;
};




// giao tiep may tinh
Blockly.Arduino['serial_on_get_print_all'] = function(block) {
  Blockly.Arduino.setups_['serial_begin'] = 'Serial.begin(115200);';

 Blockly.Arduino.definitions_['doipin'] = `
String getPinName(int pin) {
  switch (pin) {
    case 69: return "A15";
    case 68: return "A14";
    case 67: return "A13";
    case 66: return "A12";
    case 65: return "A11";
    case 64: return "A10";
    case 63: return "A9";
    case 62: return "A8";
    case 61: return "A7";
    case 60: return "A6";
    case 59: return "A5";
    case 58: return "A4";
    case 57: return "A3";
    case 56: return "A2";
    case 55: return "A1";
    case 54: return "A0";

    default: return String(pin);
  }
}`

  // Delay xử lý thời gian (nếu cần)
    const timePrintCode = `
   for (int i = 0; i < 100; i++) {
   if (time_t[i]!=0){
  Serial.print("time");
  Serial.print(i);
  Serial.print(" = ");
  Serial.print(time_t[i]);
  Serial.print("  ---  ");

  Serial.print("delay");
  Serial.print(i);
  Serial.print(" = ");
  Serial.println(delay_t[i]);
}}
    Serial.println("--------------------------");
  `;

  // In trạng thái input
    const inputPrintCode = `
    for (int i = 0; i < NUM_INPUTS ; i++) {
      int state = digitalRead(inputPins[i]);
      Serial.print("IN ");
      Serial.print(getPinName(inputPins[i]));
      Serial.print(" (");
      Serial.print(pin_in_Names[i]);
      Serial.print(") = ");
      Serial.println(state == HIGH ? "HIGH" : "LOW");
    }
    Serial.println("--------------------------");
  `;

    // In trạng thái output
    const outputPrintCode = `
    for (int i = 0; i < NUM_OUTPUTS  ; i++) {
      int state = digitalRead(outputPins[i]);
      Serial.print("OUT ");
      Serial.print(outputPins[i]);
      Serial.print(" (");
      Serial.print(pin_out_Names[i]);
      Serial.print(") = ");
      Serial.println(state == HIGH ? "HIGH" : "LOW");
    }
    Serial.println("--------------------------");
  `;

  // In các biến
  const workspace = Blockly.getMainWorkspace();
  const variableNames = Blockly.Variables.allVariables(workspace);
  let varPrintCode = '';
  for (let i = 0; i < variableNames.length; i++) {
    const varName = Blockly.Arduino.variableDB_.getName(variableNames[i], Blockly.Variables.NAME_TYPE);
    varPrintCode += `  Serial.print("${varName} = "); Serial.println(${varName});\n`;
  }

  // Tạo mã hàm printAllStates vào phần khai báo (definitions_)
  Blockly.Arduino.definitions_['print_all_states'] = `
  void printAllStates() {
  ${varPrintCode}
  ${timePrintCode}
  ${inputPrintCode}
  ${outputPrintCode}
  }
  `;
 // Ghi xử lý Serial Event
  Blockly.Arduino.definitions_['serial_event'] = `

  String inputString = "";
  bool stringComplete = false;

  String serialInput = "";
  bool serialComplete = false;

  void serialEvent() {
    while (Serial.available()) {
      char inChar = (char)Serial.read();
      if (inChar == '\\n') {
        stringComplete = true;
        serialInput = inputString;
        serialComplete = true;
      } else {
        inputString += inChar;
      }
    }
  }

  `;

    // Ghi vào loop
    if (!Blockly.Arduino.loops_) {
    Blockly.Arduino.loops_ = {};
  }

    Blockly.Arduino.loops_['serial_on_get_print_all'] = `
  if (stringComplete) {
    inputString.trim();
    if (inputString == "get") {
      printAllStates();
    }
    inputString = "";
    stringComplete = false;
  }
  `;
};



Blockly.Arduino['serial_receive_set_pin'] = function (block) {
  // Xử lý chuỗi serial vào
  Blockly.Arduino.definitions_['serial_event'] = `

String inputString = "";
bool stringComplete = false;

String serialInput = "";
bool serialComplete = false;

void serialEvent() {
  while (Serial.available()) {
    char inChar = (char)Serial.read();
    if (inChar == '\\n') {
      stringComplete = true;
      serialInput = inputString;
      serialComplete = true;
    } else {
      inputString += inChar;
    }
  }
}

`;

  // Hàm xử lý lệnh
  Blockly.Arduino.definitions_['handle_set_pin_command'] = `
void handleSetPinCommand() {
  if (serialInput.startsWith("set_pin")) {
    int dashIndex = serialInput.indexOf('-');  // vị trí dấu '-'
    if (dashIndex != -1) {
      String pinStr = serialInput.substring(7, dashIndex); // cắt từ sau 'set_pin' đến trước '-'
      int pin = pinStr.toInt();
      String action = serialInput.substring(dashIndex + 1); // phần sau dấu '-'

      pinMode(pin, OUTPUT);
      if (action == "on") {
        digitalWrite(pin, HIGH);
      } else if (action == "off") {
        digitalWrite(pin, LOW);
      }

      Serial.print("Đã set chân ");
      Serial.print(pin);
      Serial.print(" = ");
      Serial.println(action);
    }
  }
}

`;
    if (!Blockly.Arduino.loops_) {
    Blockly.Arduino.loops_ = {};
  }
 Blockly.Arduino.loops_['serial_receive_set_pin'] = `
if (serialComplete) {
  serialInput.trim();
  handleSetPinCommand();
  serialInput = "";
  serialComplete = false;
}
`;
 const nextBlock = block.getNextBlock();
  const nextCode = nextBlock ? Blockly.Arduino.blockToCode(nextBlock) : '';
  return nextCode;
};

// khai bao input
Blockly.Arduino['declare_input_mutator'] = function (block) {
  const configs = block.pinConfigs || [];
  const pins = configs.map(cfg => cfg.pin);
  const names = configs.map(cfg => `"${cfg.label}"`);

  const ten=configs.map(cfg=>cfg.label);
  const num = configs.length;

  // Đặt mã vào phần đầu chương trình
  Blockly.Arduino.definitions_['define_num_inputs'] = `#define NUM_INPUTS ${num}`;
  Blockly.Arduino.definitions_['declare_inputPins'] = `const int inputPins[NUM_INPUTS] = {${pins.join(', ')}};`;
  Blockly.Arduino.definitions_['declare_pin_inNames'] = `const char* pin_in_Names[NUM_INPUTS] = {${names.join(', ')}};`;

  for (let i = 0; i < num; i++) {
    Blockly.Arduino.definitions_["in"+i]=`#define ${ten[i]}  ${pins[i]} `;
    
  }

  return ''; // Không sinh mã ở loop
};


Blockly.Arduino['declare_output_mutator'] = function (block) {
  const configs = block.pinConfigs || [];
  const pins = configs.map(cfg => cfg.pin);
  const names = configs.map(cfg => `"${cfg.label}"`);
  const ten=configs.map(cfg=>cfg.label);
  const num = configs.length;

  // Đặt mã vào phần đầu chương trình
  Blockly.Arduino.definitions_['define_num_outputs'] = `#define NUM_OUTPUTS ${num}`;
  Blockly.Arduino.definitions_['declare_outputPins'] = `const int outputPins[NUM_OUTPUTS] = {${pins.join(', ')}};`;
  Blockly.Arduino.definitions_['declare_pin_outNames'] = `const char* pin_out_Names[NUM_OUTPUTS] = {${names.join(', ')}};`;
  for (let index = 0; index < num; index++) {
    Blockly.Arduino.definitions_["out"+index]=`#define ${ten[index]}  ${pins[index]} `;
    
  }

  return ''; // Không sinh mã ở loop
};
Blockly.Arduino['declare_multiple_variables'] = function (block) {
  const type = block.getFieldValue('TYPE');
  const vars = [];

  for (let i = 0; i < block.variableCount_; i++) {
    const input = block.getInput('VAR' + i);
    const target = input && input.connection && input.connection.targetBlock();
    if (target) {
      vars.push(Blockly.Arduino.valueToCode(block, 'VAR' + i, Blockly.Arduino.ORDER_ATOMIC));
    }
  }

  if (vars.length === 0) return '';
  Blockly.Arduino.definitions_['var']= `${type} ${vars.join(', ')};\n`;
  return '';
};


Blockly.Arduino['arduino_setup_with_defaults'] = function (block) {
  // Tạo code từ tất cả các block con trong SETUP_BODY
  const statements = Blockly.Arduino.statementToCode(block, 'SETUP_BODY');

  return '';
};
