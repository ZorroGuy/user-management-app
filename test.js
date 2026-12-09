string standalone.pan_nsdl(String record_id,String module_name)
{
epochSeconds = (zoho.currenttime.toLong() / 1000).toLong();
rec = zoho.crm.getRecordById(module_name,record_id.toLong());
// ---------- pick fields by module / applicant type ----------
if(module_name == "Accounts")
{
	// Primary applicant (Loan Application)
	pan_number = ifnull(rec.get("Entity_PAN"),"");
	dob = ifnull(rec.get("Date_of_Birth"),"");
	first_name = ifnull(rec.get("Lead_First_Name"),"");
	middle_name = ifnull(rec.get("Lead_Middle_Name"),"");
	last_name = ifnull(rec.get("Lead_Last_Name"),"");
}
else if(ifnull(rec.get("Applicants_Type"),"").equalsIgnoreCase("Guarantor"))
{
	// Guarantor (Contacts)
	pan_number = ifnull(rec.get("Guarantor_PAN_No"),"");
	dob = ifnull(rec.get("Guarantor_Date_of_Birth"),"");
	first_name = ifnull(rec.get("Guarantor_First_Name"),"");
	middle_name = ifnull(rec.get("Guarantor_Middle_Name"),"");
	last_name = ifnull(rec.get("Guarantor_Last_Name"),"");
}
else
{
	// Co-applicant (Contacts)
	pan_number = ifnull(rec.get("Co_App_PAN_No"),"");
	dob = ifnull(rec.get("Co_App_Date_of_Birth"),"");
	first_name = ifnull(rec.get("Co_Applicant_First_Name"),"");
	middle_name = ifnull(rec.get("Co_Applicant_Middle_Name"),"");
	last_name = ifnull(rec.get("Co_Applicant_Last_Name"),"");
}
fullname = (first_name + " " + middle_name + " " + last_name).trim().replaceAll(" +"," ");
info module_name + " | " + pan_number + " | " + fullname + " | " + dob;
header_data = Map();
header_data.put("X-Origin","*.chola.murugappa.com");
header_data.put("X-Authorization","<your X-Authorization value>");
header_data.put("X-Forwarded-For","10.9.100.110");
header_data.put("Authorization",standalone.get_api_token("pan_nsdl"));
// ---------- defaults ----------
response_front = Map();
apifalied = "";
error_msg = "";
error_code = "";
pan_status = "";
seeding_status = "";
name_match = "";
dob_match = "";
try 
{
	if(pan_number == "" || fullname == "" || dob.toString() == "")
	{
		apifalied = "apifailed";
		error_code = "DOB_MISSING";
		error_msg = "PAN/Name/DOB missing - NSDL not called";
	}
	else
	{
		details = Map();
		details.put("vertical","cseltrad");
		details.put("sourceSystem","csellos");
		details.put("reference_id",epochSeconds.toString());
		innerMap = Map();
		innerMap.put("pan",pan_number);
		innerMap.put("name",fullname);
		innerMap.put("fathername","");
		innerMap.put("dob",dob.toString().toDate("yyyy-MM-dd").toString("dd/MM/yyyy"));
		details.put("data",innerMap);
		info details.toString();
		url = "https://lapig.chola.murugappa.com/kycalternateapi/1.0.0/api/kyc/cseltrad/csellos/nsdl_pan_verification";
		response_front = invokeurl
		[
			url :url
			type :POST
			parameters:details.toString()
			headers:header_data
			content-type:"application/json"
		];
		info "Res - " + response_front;
		if(response_front.get("status").toString() == "200" && response_front.get("response").get("status") == true)
		{
			out = response_front.get("response").get("data").get("data").get("outputData").get(0);
			pan_status = ifnull(out.get("pan_status"),"");
			seeding_status = ifnull(out.get("seeding_status"),"");
			name_match = ifnull(out.get("name"),"");
			dob_match = ifnull(out.get("dob"),"");
			if(pan_status != "E")
			{
				apifalied = "apifailed";
				error_code = "PAN_INVALID";
				error_msg = "PAN not valid in NSDL (pan_status=" + pan_status + ")";
			}
			else if(name_match != "Y")
			{
				apifalied = "apifailed";
				error_code = "NAME_MISMATCH";
				error_msg = "NSDL name mismatch (name=" + name_match + ")";
			}
			else if(dob_match != "Y")
			{
				apifalied = "apifailed";
				error_code = "DOB_MISMATCH";
				error_msg = "NSDL DOB mismatch (dob=" + dob_match + ")";
			}
		}
		else
		{
			apifalied = "apifailed";
			error_code = "API_FAILED";
			error_msg = "NSDL API Failed: " + ifnull(response_front.get("response").get("statusMsg"),"no response");
		}
	}
}
catch (e)
{
	apifalied = "apifailed";
	error_code = "EXCEPTION";
	error_msg = "NSDL exception: " + e;
}
info error_code + " - " + error_msg;
// ---------- same frame as Signzy ----------
aadlink = seeding_status == "Y";
responce_body = {"api_name":"PAN_API","result":{"aadhaarLinked":aadlink,"aadhaarMatch":null,"aadhaarMatchInfo":"","address":"","dob":dob,"emailId":null,"firstName":first_name,"gender":"","isDirector":false,"isSalaried":null,"isSoleProp":false,"issueDate":null,"lastName":last_name,"middleName":middle_name,"mobileNo":"","name":fullname,"pan":pan_number,"profileMatch":List(),"status":pan_status}};
execution_status = "executed";
if(apifalied == "apifailed")
{
	execution_status = "failed";
	responce_body = {"error":error_msg};
}
resultMap = {"data":{"result":responce_body.get("result"),"nsdl":response_front,"execution_path":{{"request":{},"api_name":"PAN_API","time_taken":7765,"response":{"response_headers":{},"response_body":responce_body.toString(),"response_time":1796210976256,"status":200}}},"statusCode":102,"error_code":error_code,"nsdl_name":fullname,"seeding_status":seeding_status,"execution_status":execution_status}};
return resultMap;
}