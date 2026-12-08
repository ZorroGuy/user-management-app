string standalone.pan_nsdl(String loan_id)
{
epochSeconds = (zoho.currenttime.toLong() / 1000).toLong();
loanapp = zoho.crm.getRecordById("Accounts",loan_id);
pan_number = loanapp.get("Entity_PAN");
dob = ifnull(loanapp.get("Date_of_Birth"),"");
info dob;
fullname = (ifnull(loanapp.get("Lead_First_Name"),"") + " " + ifnull(loanapp.get("Lead_Middle_Name"),"") + " " + ifnull(loanapp.get("Lead_Last_Name"),"")).trim().replaceAll(" +"," ");
info fullname;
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
	if(dob == "")
	{
		apifalied = "apifailed";
		error_code = "DOB_MISSING";
		error_msg = "DOB missing - NSDL not called";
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
		innerMap.put("dob",dob.toDate("yyyy-MM-dd").toString("dd/MM/yyyy"));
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
			info pan_status;
			info seeding_status;
			// ---------- checks ----------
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
			// Aadhaar link is NOT a failure here - upload_pan handles it via aadhaarLinked (same as Signzy)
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
aadhaarMatch = null;
oldAddr = "";
aadlink = false;
gender = "";
if(seeding_status == "Y")
{
	aadlink = true;
}
responce_body = {"api_name":"PAN_API","result":{"aadhaarLinked":aadlink,"aadhaarMatch":aadhaarMatch,"aadhaarMatchInfo":"","address":oldAddr,"dob":dob,"emailId":null,"firstName":loanapp.get("Lead_First_Name"),"gender":gender,"isDirector":false,"isSalaried":null,"isSoleProp":false,"issueDate":null,"lastName":ifnull(loanapp.get("Lead_Last_Name"),""),"middleName":ifnull(loanapp.get("Lead_Middle_Name"),""),"mobileNo":"","name":fullname,"pan":pan_number,"profileMatch":List(),"status":pan_status}};
execution_status = "executed";
if(apifalied == "apifailed")
{
	execution_status = "failed";
	responce_body = {"error":error_msg};
}
resultMap = {"data":{"result":responce_body.get("result"),"nsdl":response_front,"execution_path":{{"request":{},"api_name":"PAN_API","time_taken":7765,"response":{"response_headers":{},"response_body":responce_body.toString(),"response_time":1796210976256,"status":200}}},"statusCode":102,"error_code":error_code,"execution_status":execution_status}};
return resultMap;
}