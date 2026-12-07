string standalone.pan_nsdl(String id,String action)
{
epochSeconds = (zoho.currenttime.toLong() / 1000).toLong();
loanapp = zoho.crm.getRecordById("Accounts",id);
pan_number = loanapp.get("Entity_PAN");
dob = loanapp.get("Date_of_Birth");
info dob;
fullname = loanapp.get("Lead_First_Name") + " " + loanapp.get("Lead_Middle_Name") + " " + loanapp.get("Lead_Last_Name");
header_data = Map();
header_data.put("X-Origin","*.chola.murugappa.com");
header_data.put("X-Authorization","9faahXdFAifI07ZfStUQie+0MD2foy0wiCwxewtRVtWjSNoe8");
header_data.put("X-Forwarded-For","10.9.100.110");
header_data.put("Authorization","Bearer ewwwwwwwwwIn0.eyJzdWIiOiJhcGltYW5hZ2VyIiwiYXV0IjoiQVBQTElDQVRJT04iLCJhdWQiOiIzQmpaMFRSZGYwdlJoU2JyelNVZl83OVF0VThhIiwibmJmIjoxNzgxNjE1MjQ0LCJhenAiOiIzQmpaMFRSZGYwdlJoU2JyelNVZl83OVF0VThhIiwic2NvcGUiOiJkZWZhdWx0IiwiaXNzIjoiaHR0cHM6XC9cLzEwLjkuNDcuMzY6OTQ0NFwvb2F1dGgyXC90b2tlbiIsImV4cCI6MTgxMzE1MTI0NCwiaWF0IjoxNzgxNjE1MjQ0LCJqdGkiOiI2ZjllMTYyZS1lNmU4LTRjMjctYWFhOS0xMWM4Nzc1OTgzMWEifQ.BqDaKqN0wR85totmQa263O2m5wtgeuIfD6bC6lVQsJx_4ImCaQKohaUudpd_zzOLJYewBoXgVbVTbd2645_MDyzSbinOJ-x-wfJLFMObh1R7cqF_-YR56V4j9pXB23eVUvLqnBM2jgyBjY5-mRsLxQ-6c1jMnX5J0KgrsKO-0lcs7p8Stjers6PcjnVg8MpwmxbYow5-y2x7wp3yvRCz6yUdy6hWvuqleu2j5t8IjZFC11iZDn9JlAdfpw85d-8ZE7Q0IijYGS53UUdZBDxizRrEiJgj6JiKlGijcctyyzbppJcLqEm2QpRlLSAiCpwDr7bhXXYgO6XauCppG8tw3w");

details = Map();
details.put("vertical","cseltrad");
details.put("sourceSystem","csellos");
details.put("reference_id",epochSeconds.toString());

innerMap = Map();
innerMap.put("pan",pan_number);
innerMap.put("name",fullname);
innerMap.put("dob",dob.toString("DD/MM/YYYY"));
details.put("data",innerMap);
info details.toString();

response_front = invokeurl
[
	url :"https://lstgapig.chola.murugappa.com/kycalternateapi/1.0.0/api/kyc/cseltrad/csellos/nsdl_pan_verification"
	type :POST
	parameters:details.toString()
	headers:header_data
	content-type:"application/json"
];

info response_front;
apifalied = "";
if(response_front.get("status") == "200")
{
	pan_status = response_front.get("response").get("data").get("data").get("outputData").get(0).get("pan_status");
	seeding_status = response_front.get("response").get("data").get("data").get("outputData").get(0).get("seeding_status");
	info pan_status;
	info seeding_status;
}
else
{
	apifalied = "apifailed";
}
aadhaarMatch = "";
oldAddr = "";
aadlink = false;
gender = "";
if(seeding_status == "Y")
{
	aadlink = true;
}
responce_body = {"api_name":"PAN_API","result":{"aadhaarLinked":aadlink,"aadhaarMatch":aadhaarMatch,"aadhaarMatchInfo":"","address":oldAddr,"dob":dob,"emailId":null,"firstName":loanapp.get("Lead_First_Name"),"gender":gender,"isDirector":false,"isSalaried":null,"isSoleProp":false,"issueDate":null,"lastName":loanapp.get("Lead_Last_Name"),"middleName":loanapp.get("Lead_Middle_Name"),"mobileNo":"","name":fullname,"pan":pan_number,"profileMatch":"","status":pan_status}};
execution_status = "executed";
if(apifalied == "apifailed")
{
	execution_status = "failed";
	responce_body = {"error":"API Failed"};
}
resultMap = {"data":{"result":responce_body.get("result"),"nsdl":response_front,"execution_path":{{"request":{},"api_name":"PAN_API","time_taken":7765,"response":{"response_headers":{},"response_body":responce_body.toString(),"response_time":1796210976256,"status":200}}},"statusCode":102,"execution_status":execution_status}};
return resultMap;
}
